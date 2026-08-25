import type { Answers, Gift } from './types'

const KEY = 'gf-session'

export type StoredSession = {
  name: string
  answers: Answers
  gifts: Gift[] | null
}

/** Best-effort persistence so a refresh mid-quiz doesn't start you over. */
export function saveSession(session: StoredSession) {
  try {
    localStorage.setItem(KEY, JSON.stringify(session))
  } catch {
    // Private browsing or a full quota — not worth surfacing.
  }
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredSession>
    if (typeof parsed.name !== 'string' || typeof parsed.answers !== 'object') return null
    return {
      name: parsed.name,
      answers: (parsed.answers ?? {}) as Answers,
      gifts: Array.isArray(parsed.gifts) ? parsed.gifts : null,
    }
  } catch {
    return null
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing to do.
  }
}
