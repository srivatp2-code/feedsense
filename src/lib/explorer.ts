import type { ScoredArticle } from './ranker'

/**
 * explorer — epsilon-greedy selection from the exploration dial (PRD §8.2).
 * With probability ~epsilon a card is promoted from outside the user's usual
 * profile (low base relevance) so the feed stays curious without chaos.
 * Deterministic given (epsilon, index) so re-renders are stable.
 */

export interface ExploredArticle extends ScoredArticle {
  isExploration: boolean
  explorationReason?: string
}

function rand(seed: number): number {
  const x = Math.sin(seed * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Mark a subset of lower-relevance items as exploration picks, scaled by epsilon.
 * Returns items flagged; caller still controls final ordering.
 */
export function applyExploration(scored: ScoredArticle[], epsilon: number): ExploredArticle[] {
  const sorted = [...scored].sort((a, b) => b.baseRelevance - a.baseRelevance)
  const n = sorted.length
  // candidate pool = weaker-relevance tail that exploration can surface
  const tailStart = Math.floor(n * 0.45)

  return sorted.map((s, i) => {
    let isExploration = false
    if (i >= tailStart && epsilon > 0.05) {
      // higher epsilon -> more of the tail gets promoted
      const promote = rand(i + Math.round(epsilon * 100)) < epsilon * 0.9
      isExploration = promote
    }
    return {
      ...s,
      isExploration,
      explorationReason: isExploration
        ? `Slightly outside your usual range because your exploration dial is at ${Math.round(
            epsilon * 100,
          )}%.`
        : undefined,
    }
  })
}

/**
 * Final effective score: exploration picks get a boost proportional to epsilon
 * so they actually rise into view, otherwise relevance dominates.
 */
export function effectiveScore(item: ExploredArticle, epsilon: number): number {
  if (item.isExploration) {
    return item.baseRelevance * (1 - epsilon * 0.5) + epsilon * (0.55 + item.freshness * 0.2)
  }
  return item.baseRelevance
}
