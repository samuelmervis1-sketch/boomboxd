import type { Answers, Gift } from './types'

/** Calls the serverless function — the API key lives there, never here. */
export async function generateGifts(
  name: string,
  answers: Answers,
  exclude: string[] = [],
): Promise<Gift[]> {
  const response = await fetch('/api/generate-gifts', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, answers, exclude }),
  })

  if (!response.ok) {
    const detail = await response
      .json()
      .then((body: { error?: string }) => body.error)
      .catch(() => undefined)
    throw new Error(detail ?? 'Could not generate gift ideas.')
  }

  const data = (await response.json()) as { gifts: Gift[] }
  return data.gifts
}
