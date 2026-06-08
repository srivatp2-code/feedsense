import { describe, it, expect } from 'vitest'
import type { Article, InteractionEvent } from '../../types'
import { buildRankedFeed } from '../feedPipeline'
import { scoreArticle } from '../ranker'
import {
  createInterestModel,
  applyTopicSelection,
  updateModel,
} from '../interestModel'
import { buildCorpus, bySeedId } from './helpers'

const corpus = buildCorpus()

function trainedModel() {
  // a user who strongly likes Sustainable Tech + Cities
  let m = createInterestModel()
  m = applyTopicSelection(m, ['Sustainable Tech', 'Cities'])
  const green = bySeedId(corpus, 'seed-green-cities')
  const ev: InteractionEvent = {
    articleId: green.id,
    action: 'like',
    topics: green.tags,
    source: green.source,
    ts: Date.now(),
  }
  m = updateModel(m, ev, green)
  return m
}

describe('feedPipeline — buildRankedFeed glass box (PRD §8.2)', () => {
  const model = trainedModel()
  const feed = buildRankedFeed(corpus, model, 0.2)

  it('returns the same count as the input corpus', () => {
    expect(feed).toHaveLength(corpus.length)
  })

  it('every item has matchScore in [0,1] and non-empty reasons', () => {
    for (const item of feed) {
      expect(item.matchScore).toBeGreaterThanOrEqual(0)
      expect(item.matchScore).toBeLessThanOrEqual(1)
      expect(item.reasons.length).toBeGreaterThan(0)
      for (const r of item.reasons) {
        expect(r.value).toBeGreaterThanOrEqual(0)
        expect(r.value).toBeLessThanOrEqual(1)
        expect(r.feature.length).toBeGreaterThan(0)
      }
    }
  })

  it('assigns a contiguous diversityRank to every item (diversified, no dupes)', () => {
    const ranks = feed.map((f) => f.diversityRank).sort((a, b) => a - b)
    expect(ranks).toEqual(corpus.map((_, i) => i))
  })

  it('preserves every input article exactly once (no loss/dupe)', () => {
    const ids = new Set(feed.map((f) => f.article.id))
    expect(ids.size).toBe(corpus.length)
    for (const a of corpus) expect(ids.has(a.id)).toBe(true)
  })

  it('returns [] for an empty corpus without throwing', () => {
    expect(buildRankedFeed([], model, 0.5)).toEqual([])
  })

  it('does not throw across a range of epsilon values', () => {
    for (const eps of [0, 0.1, 0.5, 0.9, 1]) {
      expect(() => buildRankedFeed(corpus, model, eps)).not.toThrow()
    }
  })
})

describe('feedPipeline — exploration responds to epsilon (PRD §8.2)', () => {
  it('epsilon=0.9 yields >= as many exploration picks as epsilon=0', () => {
    const model = trainedModel()
    const low = buildRankedFeed(corpus, model, 0).filter((f) => f.isExploration).length
    const high = buildRankedFeed(corpus, model, 0.9).filter((f) => f.isExploration).length
    expect(low).toBe(0) // epsilon 0 -> no exploration
    expect(high).toBeGreaterThanOrEqual(low)
    expect(high).toBeGreaterThan(0) // high epsilon should surface some
  })
})

describe('ranker — scoreArticle relevance (PRD §8.2)', () => {
  it('an article matching strong topics scores higher baseRelevance than an unrelated one', () => {
    const model = trainedModel() // strong on Sustainable Tech + Cities
    const onTopic = bySeedId(corpus, 'seed-walkable-cities') // Cities + Sustainable Tech
    const offTopic = bySeedId(corpus, 'seed-sleep-memory') // Psychology / Health
    const onScore = scoreArticle(onTopic, model)
    const offScore = scoreArticle(offTopic, model)
    expect(onScore.baseRelevance).toBeGreaterThan(offScore.baseRelevance)
    expect(onScore.interest).toBeGreaterThan(offScore.interest)
  })

  it('all score components stay within [0,1]', () => {
    const model = trainedModel()
    for (const a of corpus) {
      const s = scoreArticle(a, model)
      for (const v of [s.interest, s.sourceAffinity, s.freshness, s.baseRelevance]) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })

  it('freshness decays: an older article is less fresh than a newer one', () => {
    const model = createInterestModel()
    const newer = bySeedId(corpus, 'seed-green-cities') // 2026-06-06
    const older = bySeedId(corpus, 'seed-typography-web') // 2026-05-30
    expect(scoreArticle(newer, model).freshness).toBeGreaterThan(
      scoreArticle(older, model).freshness,
    )
  })
})
