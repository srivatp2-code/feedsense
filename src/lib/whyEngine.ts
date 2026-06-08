import type { Article, ImpactLevel, InterestModel, WhyReason } from '../types'
import { topicsForArticle } from './embeddingEngine'

/**
 * whyEngine — feature attribution + explanation strings (PRD §5.4 / §7.5).
 * Turns the ranking signals into the readable "Top Reasons" table.
 */

function impactFor(value: number): ImpactLevel {
  if (value >= 0.6) return 'High'
  if (value >= 0.32) return 'Medium'
  return 'Low'
}

function normWeight(model: InterestModel, topic: string): number {
  const max = Math.max(0.001, ...Object.values(model.topicWeights))
  return Math.min(1, (model.topicWeights[topic] ?? 0) / max)
}

export function buildReasons(
  article: Article,
  model: InterestModel,
  epsilon: number,
  isExploration: boolean,
): WhyReason[] {
  const reasons: WhyReason[] = []
  const topics = topicsForArticle(article, 3)

  // 1-2: strongest matching interests
  for (const topic of topics.slice(0, 2)) {
    const value = normWeight(model, topic)
    if (value <= 0.02 && !isExploration) continue
    reasons.push({
      feature: `Interest in ${topic}`,
      detail:
        value > 0.5
          ? `You engage often with this topic.`
          : `You've shown consistent interest.`,
      impact: impactFor(value),
      value: Math.max(0.08, value),
      kind: 'interest',
    })
  }

  // 3: source familiarity
  const sMax = Math.max(0.001, ...Object.values(model.sourceWeights))
  const sVal = Math.min(1, (model.sourceWeights[article.source] ?? 0) / sMax)
  if (sVal > 0.02) {
    reasons.push({
      feature: `Read similar from ${article.sourceLabel}`,
      detail: `You read articles from this source.`,
      impact: impactFor(sVal * 0.8),
      value: sVal * 0.8,
      kind: 'source',
    })
  }

  // 4: engagement recency
  const recencyVal = Math.min(1, model.interactions / 14) * 0.55
  reasons.push({
    feature: 'Engagement recency',
    detail: 'You interacted in the last 2 days.',
    impact: impactFor(recencyVal),
    value: recencyVal,
    kind: 'recency',
  })

  // 5: exploration setting
  const expVal = isExploration ? Math.max(0.45, epsilon) : epsilon * 0.45
  reasons.push({
    feature: 'Exploration setting',
    detail: isExploration
      ? 'Your surface level widened the candidate pool for this pick.'
      : 'Your surprise level favors this.',
    impact: impactFor(expVal),
    value: expVal,
    kind: 'exploration',
  })

  return reasons.sort((a, b) => b.value - a.value).slice(0, 5)
}

/** Related topics for the Why drawer tab. */
export function relatedTopics(article: Article): string[] {
  return topicsForArticle(article, 5)
}

/** Recent local signals that influenced this card (Why drawer tab). */
export function recentSignals(article: Article, model: InterestModel): string[] {
  const topics = topicsForArticle(article, 2)
  const out: string[] = []
  if (topics[0]) out.push(`Opened an article tagged ${topics[0]}`)
  if (model.sourceWeights[article.source]) out.push(`Read from ${article.sourceLabel}`)
  out.push('Adjusted exploration dial')
  return out
}
