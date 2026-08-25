import type { Question } from './types'

/**
 * The whole quiz lives here. `Quiz.tsx` renders whatever this array says, so
 * adding, cutting or reordering a question is a config edit — no component
 * touches required.
 */
export const QUESTIONS: Question[] = [
  {
    id: 'relationship',
    type: 'chips',
    prompt: 'Who is {name} to you?',
    helper: 'Sets how personal a gift can get without being strange.',
    choices: [
      { id: 'partner', label: 'Partner' },
      { id: 'family', label: 'Family' },
      { id: 'close-friend', label: 'Close friend' },
      { id: 'friend', label: 'Friend' },
      { id: 'coworker', label: 'Coworker' },
    ],
  },
  {
    id: 'occasion',
    type: 'chips',
    prompt: "What's the occasion?",
    choices: [
      { id: 'birthday', label: 'Birthday' },
      { id: 'holiday', label: 'Holiday' },
      { id: 'just-because', label: 'Just because' },
      { id: 'anniversary', label: 'Anniversary' },
      { id: 'congrats', label: 'Congrats' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'budget',
    type: 'budget',
    prompt: 'What are you spending?',
    helper: 'Every idea comes back inside this range.',
    choices: [
      { id: 'under-25', label: 'Under $25' },
      { id: '25-75', label: '$25 – $75' },
      { id: '75-150', label: '$75 – $150' },
      { id: '150-plus', label: '$150 +' },
    ],
  },
  {
    id: 'vibe',
    type: 'chips-multi',
    max: 2,
    prompt: "What's {name} like?",
    helper: 'Pick up to two.',
    choices: [
      { id: 'practical', label: 'Practical' },
      { id: 'sentimental', label: 'Sentimental' },
      { id: 'adventurous', label: 'Adventurous' },
      { id: 'cozy', label: 'Cozy' },
      { id: 'techy', label: 'Techy' },
      { id: 'stylish', label: 'Stylish' },
      { id: 'foodie', label: 'Foodie' },
      { id: 'creative', label: 'Creative' },
    ],
  },
  {
    id: 'interests',
    type: 'chips-multi',
    allowOther: true,
    prompt: 'What is {name} actually into?',
    helper: 'Pick as many as fit — or add your own.',
    choices: [
      { id: 'cooking', label: 'Cooking' },
      { id: 'coffee', label: 'Coffee' },
      { id: 'reading', label: 'Reading' },
      { id: 'music', label: 'Music' },
      { id: 'gaming', label: 'Gaming' },
      { id: 'fitness', label: 'Fitness' },
      { id: 'running', label: 'Running' },
      { id: 'hiking', label: 'Hiking' },
      { id: 'travel', label: 'Travel' },
      { id: 'film', label: 'Film & TV' },
      { id: 'art', label: 'Art' },
      { id: 'photography', label: 'Photography' },
      { id: 'gardening', label: 'Gardening' },
      { id: 'fashion', label: 'Fashion' },
      { id: 'skincare', label: 'Skincare' },
      { id: 'diy', label: 'Making things' },
      { id: 'pets', label: 'Their pet' },
      { id: 'sport', label: 'Watching sport' },
      { id: 'wine', label: 'Wine & cocktails' },
      { id: 'puzzles', label: 'Puzzles & games' },
    ],
  },
  {
    id: 'wants',
    type: 'text',
    optional: true,
    prompt: 'Has {name} mentioned wanting something?',
    helper: 'Or complained about not having it. This is usually the winner.',
    placeholder: 'Keeps saying their headphones are dying…',
    multiline: true,
  },
  {
    id: 'past-hit',
    type: 'text',
    optional: true,
    prompt: 'What have you given {name} that landed?',
    helper: 'Helps calibrate their taste rather than guessing at it.',
    placeholder: 'A record player, two birthdays ago…',
    multiline: true,
  },
  {
    id: 'gift-kind',
    type: 'chips',
    prompt: 'How does {name} like to receive things?',
    choices: [
      { id: 'experience', label: 'An experience' },
      { id: 'physical', label: 'A physical thing' },
      { id: 'consumable', label: 'Something consumable' },
      { id: 'never-buy', label: "Something they'd never buy themselves" },
    ],
  },
  {
    id: 'aesthetic',
    type: 'mood',
    prompt: "What's their taste?",
    helper: 'Go on instinct — whichever one looks like their flat.',
    choices: [
      { id: 'minimalist', label: 'Minimalist', blurb: 'Clean, quiet, considered' },
      { id: 'maximalist', label: 'Maximalist', blurb: 'Colour, pattern, more' },
      { id: 'vintage', label: 'Vintage', blurb: 'Worn-in and secondhand' },
      { id: 'outdoorsy', label: 'Outdoorsy', blurb: 'Rugged and practical' },
      { id: 'tech', label: 'Tech-forward', blurb: 'New, precise, gadgety' },
      { id: 'cozy', label: 'Homebody', blurb: 'Soft, warm, indoors' },
    ],
  },
  {
    id: 'anything-else',
    type: 'text',
    optional: true,
    prompt: 'Anything else worth knowing?',
    helper: 'The more specific, the better the ideas.',
    placeholder: 'Tiny flat, no room for anything big. Allergic to wool.',
    multiline: true,
  },
]

/**
 * Where to drop someone back in — the first question still needing an answer,
 * or the last question if they're all done. Restoring a saved session or
 * bouncing off a failed request should not send you back to question one.
 */
export function resumeIndex(answers: Record<string, unknown>): number {
  const first = QUESTIONS.findIndex((q) => {
    if (q.optional) return false
    const value = answers[q.id]
    return Array.isArray(value) ? value.length === 0 : !value
  })
  return first === -1 ? QUESTIONS.length - 1 : first
}

/** True once every non-optional question has an answer. */
export function isComplete(answers: Record<string, unknown>): boolean {
  return QUESTIONS.every((q) => {
    if (q.optional) return true
    const value = answers[q.id]
    return Array.isArray(value) ? value.length > 0 : Boolean(value)
  })
}
