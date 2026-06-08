import type { Article, InterestModel } from '../types'

/**
 * ranker — multi-objective value formula scoring (PRD §8.2).
 * baseRelevance blends interest match, source affinity, and freshness. The
 * formula is intentionally transparent: each term is exposed via whyEngine.
 */

const W_INTEREST = 0.64
const W_SOURCE = 0.16
const W_FRESH = 0.2

export interface ScoredArticle {
  article: Article
  interest: number
  sourceAffinity: number
  freshness: number
  baseRelevance: number
}

function freshnessScore(publishedAt: string): number {
  const ageMs = Date.now() - new Date(publishedAt).getTime()
  const ageDays = ageMs / 86_400_000
  if (Number.isNaN(ageDays)) return 0.5
  // exponential decay with a ~5 day half-life
  return Math.max(0.05, Math.exp(-Math.max(0, ageDays) / 5))
}

function interestMatch(article: Article, model: InterestModel): number {
  const vec = article.vector ?? {}
  const weights = model.topicWeights
  const maxW = Math.max(0.001, ...Object.values(weights))
  let score = 0
  for (const [topic, strength] of Object.entries(vec)) {
    const w = (weights[topic] ?? 0) / maxW
    score += strength * w
  }
  // squash into 0..1 — strong overlaps approach 1
  return 1 - Math.exp(-score * 2.2)
}

function sourceAffinity(article: Article, model: InterestModel): number {
  const maxS = Math.max(0.001, ...Object.values(model.sourceWeights))
  return Math.min(1, (model.sourceWeights[article.source] ?? 0) / maxS)
}

export function scoreArticle(article: Article, model: InterestModel): ScoredArticle {
  const interest = interestMatch(article, model)
  const src = sourceAffinity(article, model)
  const fresh = freshnessScore(article.publishedAt)
  const baseRelevance = W_INTEREST * interest + W_SOURCE * src + W_FRESH * fresh
  return { article, interest, sourceAffinity: src, freshness: fresh, baseRelevance }
}

export function scoreAll(articles: Article[], model: InterestModel): ScoredArticle[] {
  return articles.map((a) => scoreArticle(a, model))
}
