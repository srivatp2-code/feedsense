import { describe, it, expect } from 'vitest'
import type { Article, InteractionEvent } from '../../types'
import {
  createInterestModel,
  applyTopicSelection,
  updateModel,
  getTopTopics,
  getVectorPoints,
  getSessionMetrics,
  getProfileEvolution,
} from '../interestModel'
import { buildCorpus, bySeedId } from './helpers'

const corpus = buildCorpus()

function eventFor(article: Article, action: InteractionEvent['action']): InteractionEvent {
  return {
    articleId: article.id,
    action,
    topics: article.tags,
    source: article.source,
    ts: Date.now(),
  }
}

describe('interestModel — cold start', () => {
  it('starts with zero interactions and low stability/confidence', () => {
    const m = createInterestModel()
    expect(m.interactions).toBe(0)
    expect(m.confidence).toBe(0)
    expect(m.stability).toBeLessThan(0.2)
    expect(Object.keys(m.topicWeights)).toHaveLength(0)
  })
})

describe('interestModel — applyTopicSelection (PRD §10 cold start)', () => {
  it('raises weights for chosen topics and counts them as interactions', () => {
    const m = applyTopicSelection(createInterestModel(), ['Sustainable Tech', 'Space Exploration'])
    expect(m.topicWeights['Sustainable Tech']).toBeGreaterThan(0)
    expect(m.topicWeights['Space Exploration']).toBeGreaterThan(0)
    expect(m.interactions).toBe(2)
  })

  it('getTopTopics returns chosen topics normalized (max ~1.0) and sorted desc', () => {
    let m = createInterestModel()
    m = applyTopicSelection(m, ['Sustainable Tech'])
    // bump Sustainable Tech twice more so there is a clear ordering
    m = applyTopicSelection(m, ['Sustainable Tech', 'Design'])
    const top = getTopTopics(m)
    expect(top.length).toBeGreaterThan(0)
    expect(top[0].weight).toBeCloseTo(1, 5) // normalized max is 1.0
    expect(top[0].topic).toBe('Sustainable Tech')
    // sorted descending
    for (let i = 1; i < top.length; i++) {
      expect(top[i].weight).toBeLessThanOrEqual(top[i - 1].weight)
      expect(top[i].weight).toBeLessThanOrEqual(1)
      expect(top[i].weight).toBeGreaterThanOrEqual(0)
    }
  })

  it('getTopTopics returns [] for an empty model', () => {
    expect(getTopTopics(createInterestModel())).toEqual([])
  })
})

describe('interestModel — online updates', () => {
  const sustainArticle = bySeedId(corpus, 'seed-grid-batteries') // Sustainable Tech-heavy

  it('a "like" raises the liked article\'s dominant topic weight', () => {
    const m0 = createInterestModel()
    const m1 = updateModel(m0, eventFor(sustainArticle, 'like'), sustainArticle)
    expect(m1.topicWeights['Sustainable Tech'] ?? 0).toBeGreaterThan(
      m0.topicWeights['Sustainable Tech'] ?? 0,
    )
    expect(m1.interactions).toBe(1)
  })

  it('"not_interested" pushes the topic weight down relative to a prior like', () => {
    let m = createInterestModel()
    m = updateModel(m, eventFor(sustainArticle, 'like'), sustainArticle)
    m = updateModel(m, eventFor(sustainArticle, 'like'), sustainArticle)
    const liked = m.topicWeights['Sustainable Tech']
    const after = updateModel(m, eventFor(sustainArticle, 'not_interested'), sustainArticle)
    expect(after.topicWeights['Sustainable Tech']).toBeLessThan(liked)
  })

  it('confidence increases monotonically with interactions across several updates', () => {
    let m = createInterestModel()
    let prev = m.confidence
    const seq: Article[] = [
      bySeedId(corpus, 'seed-grid-batteries'),
      bySeedId(corpus, 'seed-green-cities'),
      bySeedId(corpus, 'seed-walkable-cities'),
      bySeedId(corpus, 'seed-ai-coworkers'),
      bySeedId(corpus, 'seed-quantum-error'),
      bySeedId(corpus, 'seed-sleep-memory'),
    ]
    for (const a of seq) {
      m = updateModel(m, eventFor(a, 'like'), a)
      expect(m.confidence).toBeGreaterThan(prev)
      prev = m.confidence
    }
    expect(m.confidence).toBeGreaterThan(0)
    expect(m.confidence).toBeLessThanOrEqual(1)
  })
})

describe('interestModel — vector points (PRD §5.3)', () => {
  it('returns a non-empty cloud with x,y in [-1,1] and weights in [0,1]', () => {
    let m = createInterestModel()
    m = applyTopicSelection(m, ['Sustainable Tech', 'Space Exploration', 'Design'])
    const points = getVectorPoints(m, 80)
    expect(points.length).toBeGreaterThan(0)
    for (const p of points) {
      expect(p.x).toBeGreaterThanOrEqual(-1)
      expect(p.x).toBeLessThanOrEqual(1)
      expect(p.y).toBeGreaterThanOrEqual(-1)
      expect(p.y).toBeLessThanOrEqual(1)
      expect(p.weight).toBeGreaterThanOrEqual(0)
      expect(p.weight).toBeLessThanOrEqual(1)
    }
  })

  it('is deterministic across calls (stable particle map)', () => {
    const m = applyTopicSelection(createInterestModel(), ['Design'])
    expect(getVectorPoints(m, 40)).toEqual(getVectorPoints(m, 40))
  })

  it('active topics add bright points beyond the ambient halo', () => {
    const empty = createInterestModel()
    const active = applyTopicSelection(empty, ['Sustainable Tech'])
    expect(getVectorPoints(active, 100).length).toBeGreaterThan(getVectorPoints(empty, 100).length)
  })
})

describe('interestModel — session metrics + evolution', () => {
  it('getSessionMetrics returns all rates within [0,1]', () => {
    let m = createInterestModel()
    const a = bySeedId(corpus, 'seed-green-cities')
    m = updateModel(m, eventFor(a, 'open'), a)
    const history: InteractionEvent[] = [eventFor(a, 'open'), eventFor(a, 'dwell')]
    const metrics = getSessionMetrics(m, history, corpus.length)
    for (const v of [metrics.readThroughRate, metrics.discoveryRate, metrics.profileStability]) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('getProfileEvolution returns a series with all values in [0,1]', () => {
    let m = createInterestModel()
    m = applyTopicSelection(m, ['Sustainable Tech', 'Cities'])
    const series = getProfileEvolution(m)
    expect(series.length).toBeGreaterThan(0)
    for (const pt of series) {
      for (const v of [pt.stability, pt.diversity, pt.confidence]) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })
})
