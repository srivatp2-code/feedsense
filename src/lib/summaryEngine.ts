import type { Article, SummaryCoverage } from '../types'

/**
 * summaryEngine — client-side, source-aware per-article Reader Summary (PRD §6).
 *
 * Honesty rules (PRD §6.2):
 *  - Never fabricate details not in the available source text.
 *  - When coverage is partial, label it (full / source_summary_based /
 *    metadata_only / limited) and never pad to hit the word target.
 *  - Target 200 words (accept 180–220) only when enough source text exists.
 *
 * Pipeline (PRD §6.4): clean -> split sentences -> drop boilerplate ->
 * score by TF-IDF overlap with title/tags + freshness/source weighting ->
 * MMR to avoid repetition -> reorder by original article order -> trim to 180–220.
 */

export interface SummaryResult {
  readerSummary: string
  summaryPreview: string
  summaryCoverage: SummaryCoverage
  summaryWordCount: number
  summaryInputLength: number
  summaryWhyItMatters?: string
}

const TARGET_MIN = 180
const TARGET = 200
const TARGET_MAX = 220
const PREVIEW_WORDS = 26

const STOP = new Set(
  'the a an and or but of to in on for with at by from as is are was were be been being this that these those it its their our your they them we you he she not into over under more most can could would should will may might about after before than then so such how why what which who do does did has have had also their there here'.split(
    ' ',
  ),
)

const BOILERPLATE = [
  /subscribe|sign up|newsletter|cookie|advertisement|read more|click here|all rights reserved/i,
  /follow us|share this|continue reading|related articles|photo:|image:|getty|reuters/i,
]

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
}

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

/** Robust sentence splitter that respects common abbreviations. */
function splitSentences(text: string): string[] {
  const cleaned = text
    .replace(/\s+/g, ' ')
    .replace(/(Mr|Mrs|Ms|Dr|Prof|Inc|Ltd|Jr|Sr|vs|etc|e\.g|i\.e|U\.S|U\.K)\./g, '$1∯')
    .trim()
  return cleaned
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
    .map((s) => s.replace(/∯/g, '.').trim())
    .filter((s) => s.length > 25 && !BOILERPLATE.some((re) => re.test(s)))
}

function jaccard(a: Set<string>, b: Set<string>): number {
  let inter = 0
  for (const w of a) if (b.has(w)) inter++
  const union = a.size + b.size - inter
  return union ? inter / union : 0
}

/** Pick the closing "why it matters" sentence if the text earns one (PRD §6.2.7). */
function extractWhyItMatters(sentences: string[]): string | undefined {
  const cue = /(takeaway|matters|means|practical|implication|the point|in short|bottom line|lesson|insight)/i
  const hit = [...sentences].reverse().find((s) => cue.test(s) && wordCount(s) <= 42)
  return hit
}

function clip(text: string, words: number): string {
  const parts = text.trim().split(/\s+/)
  if (parts.length <= words) return text.trim()
  return parts.slice(0, words).join(' ').replace(/[,;:]?$/, '') + '…'
}

/**
 * Extractive summary from a full body. Scores sentences by TF-IDF overlap with
 * the title/tags, position (lead bias), and length, then MMR-selects to avoid
 * repetition and reorders by original position. Trims to the 180–220 band.
 */
function extractiveSummary(article: Article, body: string): { text: string; why?: string } {
  const sentences = splitSentences(body)
  if (sentences.length === 0) return { text: '' }

  // document frequency for a light IDF
  const tokenized = sentences.map((s) => tokenize(s))
  const df = new Map<string, number>()
  tokenized.forEach((toks) => {
    for (const w of new Set(toks)) df.set(w, (df.get(w) ?? 0) + 1)
  })
  const N = sentences.length
  const idf = (w: string) => Math.log((N + 1) / ((df.get(w) ?? 0) + 0.5))

  const queryTokens = new Set(tokenize(`${article.title} ${article.title} ${article.tags.join(' ')}`))

  const scored = sentences.map((s, i) => {
    const toks = tokenized[i]
    const tfidf = toks.reduce((acc, w) => acc + (queryTokens.has(w) ? idf(w) * 1.6 : idf(w) * 0.25), 0)
    const positionBonus = i === 0 ? 2.2 : i < 3 ? 1.1 : i > N - 2 ? 0.9 : 0
    const lengthPenalty = wordCount(s) > 45 ? -0.6 : wordCount(s) < 8 ? -1 : 0
    const score = tfidf / Math.sqrt(toks.length || 1) + positionBonus + lengthPenalty
    return { s, i, score, tokSet: new Set(toks) }
  })

  // MMR selection: balance score against similarity to already-picked sentences
  const ordered = [...scored].sort((a, b) => b.score - a.score)
  const selected: typeof scored = []
  let words = 0
  const lambda = 0.7
  while (ordered.length && words < TARGET_MAX) {
    let bestIdx = 0
    let best = -Infinity
    for (let k = 0; k < ordered.length; k++) {
      const cand = ordered[k]
      let maxSim = 0
      for (const sel of selected) {
        const sim = jaccard(cand.tokSet, sel.tokSet)
        if (sim > maxSim) maxSim = sim
      }
      const mmr = lambda * cand.score - (1 - lambda) * maxSim * 5
      if (mmr > best) {
        best = mmr
        bestIdx = k
      }
    }
    const pick = ordered.splice(bestIdx, 1)[0]
    // stop if adding this sentence overshoots the band badly
    if (words >= TARGET_MIN && words + wordCount(pick.s) > TARGET_MAX) break
    selected.push(pick)
    words += wordCount(pick.s)
    if (words >= TARGET) {
      // allow one more only if we're still under min; otherwise stop near target
      if (words >= TARGET_MIN) break
    }
  }

  // reorder by original article order for natural reading flow
  selected.sort((a, b) => a.i - b.i)
  let text = selected.map((x) => x.s).join(' ')

  // trim a trailing sentence if we slightly overshot
  if (wordCount(text) > TARGET_MAX) {
    while (selected.length > 1 && wordCount(text) > TARGET_MAX) {
      selected.pop()
      text = selected.map((x) => x.s).join(' ')
    }
  }

  return { text, why: extractWhyItMatters(sentences) }
}

/**
 * Compose a faithful summary from a rich source-provided summary plus metadata,
 * without inventing facts (PRD §6.3 "source_summary_based").
 */
function sourceSummaryBased(article: Article): string {
  const base = (article.summary ?? '').trim()
  const topics = article.tags.slice(0, 3).join(', ')
  const lead = base.replace(/\s+/g, ' ')
  const context =
    topics && !base.toLowerCase().includes(topics.toLowerCase().split(',')[0].trim().toLowerCase())
      ? ` The piece sits within ${topics}, based on the summary ${article.sourceLabel} provides.`
      : ` This reflects the summary ${article.sourceLabel} provides for the story.`
  return (lead.endsWith('.') ? lead : lead + '.') + context
}

/** Honest metadata-only line — never a fake 200 words (PRD §6.3 "limited"). */
function metadataOnly(article: Article): string {
  const topics = article.tags.length ? article.tags.slice(0, 3).join(', ') : 'general interest'
  const lead = article.summary?.trim()
  if (lead) {
    return `${lead.endsWith('.') ? lead : lead + '.'} Limited source text is available inside FeedSense, so this is a short metadata summary covering ${topics}. Open the original for the full article.`
  }
  return `${article.sourceLabel} published this story on ${topics}. Only the headline and tags are available to summarize on-device, so FeedSense is not guessing the full article. Open the original for complete details.`
}

/**
 * Generate a per-article Reader Summary. Pure, deterministic, no network — safe
 * to run in idle time or a Web Worker (PRD §6.4 / FR-40).
 */
export function summarizeArticle(article: Article): SummaryResult {
  const body = (article.sourceText ?? '').trim()
  const bodyWords = wordCount(body)
  const summaryWords = wordCount(article.summary ?? '')
  const summaryInputLength = bodyWords + summaryWords

  // Coverage decision (PRD §6.3)
  if (bodyWords >= 120) {
    const { text, why } = extractiveSummary(article, body)
    const wc = wordCount(text)
    if (wc >= TARGET_MIN - 25) {
      return {
        readerSummary: text,
        summaryPreview: clip(article.summary ?? text, PREVIEW_WORDS),
        summaryCoverage: 'full',
        summaryWordCount: wc,
        summaryInputLength,
        summaryWhyItMatters: why,
      }
    }
    // extraction came up short — fall through to source-summary handling, labeled honestly
  }

  if (summaryWords >= 14) {
    const text = sourceSummaryBased(article)
    return {
      readerSummary: text,
      summaryPreview: clip(article.summary ?? '', PREVIEW_WORDS),
      summaryCoverage: 'source_summary_based',
      summaryWordCount: wordCount(text),
      summaryInputLength,
    }
  }

  const text = metadataOnly(article)
  return {
    readerSummary: text,
    summaryPreview: clip(article.summary ?? article.title, PREVIEW_WORDS),
    summaryCoverage: summaryWords > 0 ? 'limited' : 'metadata_only',
    summaryWordCount: wordCount(text),
    summaryInputLength,
  }
}

/** Human label + helper copy for a coverage level (PRD §6.2.4 / Appendix A). */
export function coverageMeta(coverage: SummaryCoverage): { label: string; tone: 'full' | 'partial' } {
  switch (coverage) {
    case 'full':
      return { label: 'Full summary', tone: 'full' }
    case 'source_summary_based':
      return { label: 'Source-summary based', tone: 'partial' }
    case 'limited':
      return { label: 'Limited source text', tone: 'partial' }
    case 'metadata_only':
      return { label: 'Metadata only', tone: 'partial' }
  }
}

/** Mutate an article in place with its summary fields. */
export function hydrateSummary(article: Article): Article {
  const r = summarizeArticle(article)
  article.readerSummary = r.readerSummary
  article.summaryPreview = r.summaryPreview
  article.summaryCoverage = r.summaryCoverage
  article.summaryWordCount = r.summaryWordCount
  article.summaryInputLength = r.summaryInputLength
  article.summaryWhyItMatters = r.summaryWhyItMatters
  article.summaryGeneratedAt = Date.now()
  return article
}
