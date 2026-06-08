import { describe, it, expect } from 'vitest'
import { embedCorpus, topicsForArticle, cosine } from '../embeddingEngine'
import { buildCorpus, bySeedId } from './helpers'

const corpus = buildCorpus()

function l2(vec: Record<string, number>): number {
  return Math.sqrt(Object.values(vec).reduce((s, v) => s + v * v, 0))
}

describe('embeddingEngine — vectors (PRD §8.2)', () => {
  it('assigns every article a non-empty L2-normalized vector (norm ~1)', () => {
    for (const a of corpus) {
      const vec = a.vector ?? {}
      expect(Object.keys(vec).length).toBeGreaterThan(0)
      expect(l2(vec)).toBeCloseTo(1, 5)
    }
  })

  it('a Sustainable Tech tagged article scores Sustainable Tech as a top topic', () => {
    const green = bySeedId(corpus, 'seed-green-cities') // tagged Sustainable Tech
    const top = topicsForArticle(green, 4)
    expect(top).toContain('Sustainable Tech')
  })

  it('idempotent: re-embedding produces the same vectors', () => {
    const a = bySeedId(corpus, 'seed-quantum-error')
    const before = { ...(a.vector ?? {}) }
    embedCorpus(corpus)
    expect(a.vector).toEqual(before)
  })
})

describe('embeddingEngine — cosine', () => {
  it('cosine of a vector with itself ≈ 1', () => {
    const a = bySeedId(corpus, 'seed-fungi-internet')
    expect(cosine(a.vector ?? {}, a.vector ?? {})).toBeCloseTo(1, 5)
  })

  it('an unrelated article scores lower self-similarity than identity', () => {
    const fungi = bySeedId(corpus, 'seed-fungi-internet') // Nature / Science
    const typography = bySeedId(corpus, 'seed-typography-web') // Design / Software
    const self = cosine(fungi.vector ?? {}, fungi.vector ?? {})
    const cross = cosine(fungi.vector ?? {}, typography.vector ?? {})
    expect(cross).toBeLessThan(self)
    expect(cross).toBeGreaterThanOrEqual(0)
  })

  it('topically related articles are more similar than unrelated ones', () => {
    const greenCities = bySeedId(corpus, 'seed-green-cities') // Sustainable Tech + Cities
    const walkable = bySeedId(corpus, 'seed-walkable-cities') // Cities + Sustainable Tech
    const sleep = bySeedId(corpus, 'seed-sleep-memory') // Psychology / Health
    const related = cosine(greenCities.vector ?? {}, walkable.vector ?? {})
    const unrelated = cosine(greenCities.vector ?? {}, sleep.vector ?? {})
    expect(related).toBeGreaterThan(unrelated)
  })
})
