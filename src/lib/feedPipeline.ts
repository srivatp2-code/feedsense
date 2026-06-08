import type { Article, InterestModel, RankedArticle } from '../types'
import { mmrRerank } from './diversity'
import { applyExploration, effectiveScore } from './explorer'
import { scoreAll } from './ranker'
import { buildReasons } from './whyEngine'

/**
 * buildRankedFeed — the full glass-box ranking pipeline (PRD §8.2/§8.3).
 * score (ranker) -> select (explorer / epsilon-greedy) -> explain (whyEngine)
 * -> diversify (MMR). Every RankedArticle carries its score + reasons so the UI
 * can show exactly why it was chosen.
 */
export function buildRankedFeed(
  articles: Article[],
  model: InterestModel,
  epsilon: number,
): RankedArticle[] {
  if (!articles.length) return []

  const scored = scoreAll(articles, model)
  const explored = applyExploration(scored, epsilon)

  // effective score determines match %; normalize to a pleasant 0.45–0.98 band
  const withEff = explored.map((e) => ({ e, eff: effectiveScore(e, epsilon) }))
  const max = Math.max(...withEff.map((x) => x.eff)) || 1
  const min = Math.min(...withEff.map((x) => x.eff))
  const span = max - min || 1

  const ranked: RankedArticle[] = withEff.map(({ e, eff }) => {
    const matchScore = 0.45 + ((eff - min) / span) * 0.53
    return {
      article: e.article,
      matchScore: Math.round(matchScore * 100) / 100,
      baseRelevance: e.baseRelevance,
      isExploration: e.isExploration,
      explorationReason: e.explorationReason,
      reasons: buildReasons(e.article, model, epsilon, e.isExploration),
      diversityRank: 0,
    }
  })

  // order by match, then diversify so similar stories don't cluster
  ranked.sort((a, b) => b.matchScore - a.matchScore)
  return mmrRerank(ranked)
}
