import type { Article, RawArticle, SourceId } from '../types'

const SOURCE_LABELS: Record<SourceId, string> = {
  hacker_news: 'Hacker News',
  spaceflight_news: 'Spaceflight News',
  planet_forward: 'Planet Forward',
  seed: 'FeedSense',
}

const WORDS_PER_MIN = 220

/** Estimate reading time from whatever source text we have. */
function estimateReadingTime(raw: RawArticle): number {
  const text = `${raw.title} ${raw.summary ?? ''} ${raw.sourceText ?? ''}`.trim()
  const words = text ? text.split(/\s+/).length : 0
  // Articles usually run longer than the snippet we hold; bias toward a sane 4-9 min.
  const est = Math.round(words / WORDS_PER_MIN) + (raw.sourceText ? 4 : 5)
  return Math.min(12, Math.max(3, est))
}

/** Convert a source-specific raw article into the common Article schema (PRD §6.5). */
export function normalizeArticle(raw: RawArticle): Article {
  const tags = (raw.tags ?? []).filter(Boolean)
  return {
    id: raw.id,
    source: raw.source,
    sourceLabel: SOURCE_LABELS[raw.source] ?? raw.source,
    title: raw.title.trim(),
    summary: raw.summary?.trim(),
    sourceText: raw.sourceText?.trim(),
    url: raw.url,
    image: raw.image ?? null,
    publishedAt: raw.publishedAt ?? new Date().toISOString(),
    tags,
    readingTimeMin: estimateReadingTime(raw),
  }
}

export function normalizeAll(raws: RawArticle[]): Article[] {
  const seen = new Set<string>()
  const out: Article[] = []
  for (const raw of raws) {
    if (!raw?.title || seen.has(raw.id)) continue
    seen.add(raw.id)
    out.push(normalizeArticle(raw))
  }
  return out
}
