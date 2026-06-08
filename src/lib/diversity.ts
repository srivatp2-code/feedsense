import type { RankedArticle } from '../types'
import { cosine } from './embeddingEngine'

/**
 * diversity — MMR (Maximal Marginal Relevance) re-rank (PRD §8.2).
 * Trades off relevance against novelty vs. already-selected items so the feed
 * doesn't show five near-identical stories in a row.
 */
export function mmrRerank(ranked: RankedArticle[], lambda = 0.72): RankedArticle[] {
  const remaining = [...ranked]
  const selected: RankedArticle[] = []

  while (remaining.length) {
    let bestIdx = 0
    let bestScore = -Infinity
    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i]
      const rel = cand.matchScore
      let maxSim = 0
      for (const s of selected) {
        const sim = cosine(cand.article.vector ?? {}, s.article.vector ?? {})
        if (sim > maxSim) maxSim = sim
      }
      const mmr = lambda * rel - (1 - lambda) * maxSim
      if (mmr > bestScore) {
        bestScore = mmr
        bestIdx = i
      }
    }
    const chosen = remaining.splice(bestIdx, 1)[0]
    chosen.diversityRank = selected.length
    selected.push(chosen)
  }
  return selected
}
