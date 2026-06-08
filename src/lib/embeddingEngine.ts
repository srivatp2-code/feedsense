import type { Article } from '../types'
import { TOPICS } from './topics'

/**
 * embeddingEngine — TF-IDF + metadata vector creation (PRD §8.2).
 * Produces a normalized topic-weighted vector per article. The vector is keyed
 * by topic name so the interest model, ranker, and "why" engine all speak the
 * same language. Tags are treated as strong metadata signals.
 */

const STOP = new Set(
  'the a an and or but of to in on for with at by from as is are was were be been being this that these those it its their our your his her they them we you i he she not no into over under more most can could would should will may might into about after before than then so such how why what which who'.split(
    ' ',
  ),
)

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
}

function articleText(a: Article): string {
  return `${a.title} ${a.title} ${a.tags.join(' ')} ${a.summary ?? ''} ${a.sourceText ?? ''}`
}

/** Build IDF over the corpus so common words contribute less. */
function buildIdf(corpus: Article[]): Map<string, number> {
  const df = new Map<string, number>()
  for (const a of corpus) {
    const seen = new Set(tokenize(articleText(a)))
    for (const w of seen) df.set(w, (df.get(w) ?? 0) + 1)
  }
  const n = Math.max(1, corpus.length)
  const idf = new Map<string, number>()
  for (const [w, d] of df) idf.set(w, Math.log((n + 1) / (d + 0.5)))
  return idf
}

/**
 * Score how strongly an article expresses each taxonomy topic, using TF-IDF
 * weighted keyword overlap plus an explicit boost for matching tags.
 */
function topicVector(a: Article, idf: Map<string, number>): Record<string, number> {
  const tf = new Map<string, number>()
  for (const w of tokenize(articleText(a))) tf.set(w, (tf.get(w) ?? 0) + 1)

  const lowerTags = a.tags.map((t) => t.toLowerCase())
  const vec: Record<string, number> = {}

  for (const topic of TOPICS) {
    let score = 0
    for (const kw of topic.keywords) {
      // multi-word keywords: check substring presence in the raw text
      if (kw.includes(' ')) {
        if (articleText(a).toLowerCase().includes(kw)) score += 1.5
        continue
      }
      const count = tf.get(kw) ?? 0
      if (count > 0) score += count * (idf.get(kw) ?? 1)
    }
    // strong boost when the topic is an explicit tag
    if (lowerTags.includes(topic.topic.toLowerCase())) score += 4
    if (score > 0) vec[topic.topic] = score
  }

  // L2 normalize so longer articles don't dominate
  const norm = Math.sqrt(Object.values(vec).reduce((s, v) => s + v * v, 0)) || 1
  for (const k of Object.keys(vec)) vec[k] = vec[k] / norm
  return vec
}

/** Attach a normalized topic vector to every article. Returns the same array. */
export function embedCorpus(articles: Article[]): Article[] {
  const idf = buildIdf(articles)
  for (const a of articles) a.vector = topicVector(a, idf)
  return articles
}

/** Topics an article expresses, strongest first (used for chips / signals). */
export function topicsForArticle(a: Article, limit = 4): string[] {
  const vec = a.vector ?? {}
  return Object.entries(vec)
    .sort((x, y) => y[1] - x[1])
    .slice(0, limit)
    .map(([t]) => t)
}

/** Cosine similarity between two sparse topic vectors. */
export function cosine(a: Record<string, number>, b: Record<string, number>): number {
  let dot = 0
  for (const k of Object.keys(a)) dot += (a[k] ?? 0) * (b[k] ?? 0)
  return dot // both are L2-normalized already
}
