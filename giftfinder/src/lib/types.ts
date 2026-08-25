/** One of the six aesthetic tiles in the visual picker. */
export type MoodId =
  | 'minimalist'
  | 'maximalist'
  | 'vintage'
  | 'outdoorsy'
  | 'tech'
  | 'cozy'

export type Choice = { id: string; label: string }

type Base = {
  id: string
  /** `{name}` is replaced with the person's name at render time. */
  prompt: string
  helper?: string
  optional?: boolean
}

export type Question =
  | (Base & { type: 'chips'; choices: Choice[] })
  | (Base & { type: 'chips-multi'; choices: Choice[]; max?: number; allowOther?: boolean })
  | (Base & { type: 'budget'; choices: Choice[] })
  | (Base & { type: 'text'; placeholder: string; multiline?: boolean })
  | (Base & { type: 'mood'; choices: { id: MoodId; label: string; blurb: string }[] })

/** Single-choice questions store a string, multi-choice an array. */
export type Answer = string | string[]
export type Answers = Record<string, Answer>

export type Session = {
  name: string
  answers: Answers
}

export type Gift = {
  name: string
  description: string
  whyItFits: string
  priceRange: string
  searchQuery: string
  imageQuery: string
}

export type GiftImage = {
  url: string
  credit: { name: string; link: string } | null
}

/** Substitutes the person's name into a prompt template. */
export function fill(template: string, name: string): string {
  return template.replaceAll('{name}', name)
}

export function asArray(answer: Answer | undefined): string[] {
  if (Array.isArray(answer)) return answer
  return answer ? [answer] : []
}
