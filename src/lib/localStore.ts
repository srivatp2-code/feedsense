import type { InteractionEvent, InterestModel } from '../types'

/**
 * localStore — optional, on-device persistence (PRD §8.2). Nothing here ever
 * leaves the browser. Persistence is OFF by default and only writes when the
 * user explicitly enables it (PRD §10 "Save my interest model on this device only").
 */
const KEY = 'feedsense.v1'

export interface PersistedState {
  model: InterestModel
  epsilon: number
  savedIds: string[]
  selectedTopics: string[]
  history: InteractionEvent[]
}

function available(): boolean {
  try {
    const k = '__fs_test__'
    localStorage.setItem(k, '1')
    localStorage.removeItem(k)
    return true
  } catch {
    return false
  }
}

export function loadState(): PersistedState | null {
  if (!available()) return null
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as PersistedState) : null
  } catch {
    return null
  }
}

export function saveState(state: PersistedState): void {
  if (!available()) return
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* quota / private mode — fail silently, stay in-memory (PRD §10) */
  }
}

/** Reset clears everything FeedSense learned on this device (PRD Appendix A). */
export function clearState(): void {
  if (!available()) return
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

export function storageAvailable(): boolean {
  return available()
}
