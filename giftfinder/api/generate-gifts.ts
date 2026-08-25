import type { VercelRequest, VercelResponse } from '@vercel/node'
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import * as z from 'zod/v4'
import { rateLimit } from './_rateLimit.js'

const MODEL = 'claude-opus-5'
const WANTED = 9

/** Shape the model is constrained to produce. The descriptions are prompt. */
const GiftSchema = z.object({
  name: z
    .string()
    .describe('The gift, named specifically enough to search for. Not a category.'),
  description: z.string().describe('One plain sentence on what it actually is.'),
  whyItFits: z
    .string()
    .describe(
      'One sentence tying this to something they actually said in the quiz, naming the person.',
    ),
  priceRange: z.string().describe('A realistic range like "$40 – $60", inside their budget.'),
  searchQuery: z.string().describe('What you would type into Google Shopping to buy this.'),
  imageQuery: z
    .string()
    .describe(
      'Two to four words describing the physical object for a stock photo search. No brand names.',
    ),
})

const BatchSchema = z.object({
  gifts: z.array(GiftSchema),
})

/** What the client is allowed to send. */
const RequestSchema = z.object({
  name: z.string().trim().min(1).max(60),
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  /** Gift names already shown, so "Regenerate" returns something new. */
  exclude: z.array(z.string()).max(60).optional(),
})

const SYSTEM = `You help someone choose a gift for one specific person, using answers they gave about that person.

Return exactly ${WANTED} ideas.

Rules that matter:
- Be specific. "A nice notebook" is a failure; "hardcover dot-grid notebook, A5" is right. Name a real product type someone can search for. Do not invent brand names or model numbers you are not sure exist.
- Stay inside their stated budget. Every priceRange must sit within that bracket, not above it.
- whyItFits must cite something they actually told you — the hobby they picked, the thing the person complained about, the past gift that landed — and use the person's name. If a suggestion could be pasted into anyone else's results unchanged, it is too generic. Rewrite it.
- Spread the batch. Roughly half should be the sensible, high-hit-rate picks; the rest should be things they would not have thought of. Never nine variations on one idea.
- Respect how they like to receive things, but one or two of the nine may break that rule if the idea is strong.
- Never suggest a gift card, and never suggest something so generic it reads as filler (candles, socks, mugs) unless their answers point straight at it.
- If they left the optional questions blank, lean harder on the interests and vibe you do have.

imageQuery is for a stock photo search: describe the physical object plainly, no brands, no people.`

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  // Each call costs real money, so this is tighter than the image endpoint.
  if (!rateLimit(req, res, { limit: 10 })) return

  const parsed = RequestSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Malformed quiz answers.' })
  }
  const { name, answers, exclude } = parsed.data

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: 'ANTHROPIC_API_KEY is not set on the server.',
    })
  }

  const client = new Anthropic()

  try {
    const message = await client.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system: SYSTEM,
      // Low effort keeps the reveal snappy; the task is taste, not reasoning
      // depth, and the schema does the structural work.
      output_config: { effort: 'low', format: zodOutputFormat(BatchSchema) },
      messages: [{ role: 'user', content: buildPrompt(name, answers, exclude) }],
    })

    if (message.stop_reason === 'refusal') {
      return res.status(422).json({
        error: 'Claude declined to answer that one. Try rephrasing the free-text answers.',
      })
    }

    const gifts = message.parsed_output?.gifts ?? []
    if (gifts.length === 0) {
      return res.status(502).json({ error: 'No gift ideas came back. Try again.' })
    }

    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ gifts: gifts.slice(0, WANTED) })
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return res.status(500).json({ error: 'The server’s Anthropic API key was rejected.' })
    }
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: 'Claude is rate limiting us. Try again shortly.' })
    }
    if (error instanceof Anthropic.APIError) {
      console.error('Anthropic API error', error.status, error.message)
      return res.status(502).json({ error: 'Could not reach Claude. Try again.' })
    }
    console.error('generate-gifts failed', error)
    return res.status(500).json({ error: 'Something went wrong generating ideas.' })
  }
}

/** Renders the answers as labelled lines rather than raw JSON. */
function buildPrompt(
  name: string,
  answers: Record<string, string | string[]>,
  exclude: string[] | undefined,
): string {
  const say = (key: string) => {
    const value = answers[key]
    if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : null
    return value && value.trim().length > 0 ? value.trim() : null
  }

  const lines = [
    `Person: ${name}`,
    `Relationship to me: ${say('relationship') ?? 'not said'}`,
    `Occasion: ${say('occasion') ?? 'not said'}`,
    `Budget: ${say('budget') ?? 'not said'}`,
    `Their vibe: ${say('vibe') ?? 'not said'}`,
    `Into: ${say('interests') ?? 'not said'}`,
    `Aesthetic: ${say('aesthetic') ?? 'not said'}`,
    `Prefers to receive: ${say('gift-kind') ?? 'not said'}`,
  ]

  const wants = say('wants')
  if (wants) lines.push(`Has mentioned wanting: ${wants}`)

  const pastHit = say('past-hit')
  if (pastHit) lines.push(`A past gift that landed: ${pastHit}`)

  const extra = say('anything-else')
  if (extra) lines.push(`Also worth knowing: ${extra}`)

  if (exclude && exclude.length > 0) {
    lines.push(
      '',
      `I have already seen and passed on these, so suggest ${WANTED} different ideas: ${exclude.join(', ')}`,
    )
  }

  return lines.join('\n')
}
