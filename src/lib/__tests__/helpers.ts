import type { Article } from '../../types'
import { SEED_ARTICLES } from '../../data/seed'
import { normalizeAll } from '../normalizeArticle'
import { embedCorpus } from '../embeddingEngine'

/** Build the real seed corpus through normalize + embed, exactly as the app does. */
export function buildCorpus(): Article[] {
  return embedCorpus(normalizeAll(SEED_ARTICLES))
}

export function bySeedId(corpus: Article[], id: string): Article {
  const a = corpus.find((x) => x.id === id)
  if (!a) throw new Error(`seed article ${id} not found`)
  return a
}

/** Collapse all whitespace to single spaces and lowercase for substring tests. */
export function normWs(s: string): string {
  return s.replace(/\s+/g, ' ').trim().toLowerCase()
}
