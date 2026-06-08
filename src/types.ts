// FeedSense shared type contract — every module/component builds against this.
// Article schema follows PRD §6.5; summary + recommendation types follow §6 / §8.

export type SourceId = 'hacker_news' | 'spaceflight_news' | 'planet_forward' | 'seed'

export type SummaryCoverage =
  | 'full' // full body available -> extractive 180-220 word summary
  | 'source_summary_based' // rich source summary expanded/structured
  | 'metadata_only' // title + tags + source only
  | 'limited' // limited source text

/** Raw article as returned by a source adapter, before normalization. */
export interface RawArticle {
  id: string
  source: SourceId
  title: string
  summary?: string // source-provided short summary when available
  sourceText?: string // full body when legally/technically available
  url: string
  image?: string | null
  publishedAt?: string // ISO timestamp
  tags?: string[]
}

/** Normalized Article — the common schema the whole app consumes (PRD §6.5). */
export interface Article {
  id: string
  source: SourceId
  sourceLabel: string // human label e.g. "Planet Forward"
  title: string
  summary?: string
  sourceText?: string
  url: string
  image: string | null
  publishedAt: string
  tags: string[]

  // Per-article Reader Summary fields (hydrated by summaryEngine)
  readerSummary?: string
  summaryPreview?: string // 2-3 line collapsed preview
  summaryCoverage?: SummaryCoverage
  summaryWordCount?: number
  summaryInputLength?: number // # source words available to summarizer
  summaryWhyItMatters?: string
  summaryGeneratedAt?: number // local timestamp

  // Derived presentation
  readingTimeMin: number

  // Embedding (TF-IDF + metadata vector), keyed by feature/topic
  vector?: Record<string, number>
}

/** A ranked feed item with full scoring transparency (glass box). */
export interface RankedArticle {
  article: Article
  matchScore: number // 0..1 final match shown as %
  baseRelevance: number // model relevance before exploration
  isExploration: boolean // selected via epsilon-greedy outside usual profile
  explorationReason?: string
  reasons: WhyReason[] // top contributing features
  diversityRank: number
}

export type ImpactLevel = 'High' | 'Medium' | 'Low'

/** One row of the "Why am I seeing this?" attribution table (PRD §5.4 / §7.5). */
export interface WhyReason {
  feature: string // e.g. "Interest in Sustainable Tech"
  detail: string // explanation copy
  impact: ImpactLevel
  value: number // 0..1 "your value" bar
  kind: 'interest' | 'source' | 'recency' | 'exploration' | 'diversity'
}

/** Online interest model state (PRD §8.2 interestModel.ts). */
export interface InterestModel {
  // per-topic weight vector, online-updated with decay
  topicWeights: Record<string, number>
  sourceWeights: Record<string, number>
  interactions: number
  stability: number // 0..1 — how converged the model is
  diversity: number // 0..1 — discovery rate proxy
  confidence: number // 0..1
  lastUpdated: number
}

export type FeedbackAction =
  | 'like'
  | 'save'
  | 'not_interested'
  | 'open'
  | 'dwell'
  | 'summary_expand'

export interface InteractionEvent {
  articleId: string
  action: FeedbackAction
  topics: string[]
  source: SourceId
  ts: number
}

/** Session-only, local metrics shown in the left rail (PRD §5.3). */
export interface SessionMetrics {
  readThroughRate: number // share of cards opened/dwelled
  discoveryRate: number // share of feed outside strongest topics
  profileStability: number // model convergence
  readThroughTrend: number // delta % for the sparkline arrow
  discoveryTrend: number
  stabilityTrend: number
}

export interface TopicWeight {
  topic: string
  weight: number // normalized 0..1
}

/** Live interest-vector visualization point. */
export interface VectorPoint {
  topic: string
  axis: VectorAxis
  weight: number
  x: number // -1..1 normalized in axis space
  y: number
}

export type VectorAxis = 'Ideas' | 'People' | 'Nature' | 'Tech' | 'Society' | 'Culture'

/** Profile-evolution sparkline series (PRD right profile drawer). */
export interface ProfileEvolutionPoint {
  label: string // e.g. "May 10"
  stability: number
  diversity: number
  confidence: number
}

export type ExplorationState = {
  epsilon: number // 0..1 exploration value (the dial)
  label: string
  helper: string
}
