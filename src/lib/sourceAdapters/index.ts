import type { RawArticle } from '../../types'
import { SEED_ARTICLES } from '../../data/seed'
import { fetchHackerNews } from './hackerNews'
import { fetchSpaceflightNews } from './spaceflightNews'

export interface SourceLoadResult {
  articles: RawArticle[]
  liveSources: string[]
  usedFallback: boolean
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  return Promise.race([
    p,
    new Promise<T>((_, reject) => ctrl.signal.addEventListener('abort', () => reject(new Error('timeout')))),
  ]).finally(() => clearTimeout(timer)) as Promise<T>
}

/**
 * Load the candidate pool. Always merges the bundled seed (so the demo is rich
 * and the "source down" fallback is graceful, PRD §10). Live sources are best
 * effort — if one fails, we keep the rest plus seed; the UI shows a non-blocking
 * banner.
 */
export async function loadSources(): Promise<SourceLoadResult> {
  const liveSources: string[] = []
  let usedFallback = false

  const settled = await Promise.allSettled([
    withTimeout(fetchHackerNews(), 6000),
    withTimeout(fetchSpaceflightNews(), 6000),
  ])

  const live: RawArticle[] = []
  const labels = ['Hacker News', 'Spaceflight News']
  settled.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value.length) {
      live.push(...r.value)
      liveSources.push(labels[i])
    } else {
      usedFallback = true
    }
  })

  // Seed always included — guarantees rich, summarizable content up top.
  const articles = [...SEED_ARTICLES, ...live]
  if (!live.length) usedFallback = true

  return { articles, liveSources, usedFallback }
}
