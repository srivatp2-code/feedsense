import { describe, it, expect } from 'vitest'
import type { RawArticle } from '../../types'
import { normalizeArticle, normalizeAll } from '../normalizeArticle'
import { SEED_ARTICLES } from '../../data/seed'

describe('normalizeArticle — reading time + labels (PRD §6.5)', () => {
  it('readingTimeMin is within a sane 3–12 range for every seed article', () => {
    for (const raw of SEED_ARTICLES) {
      const a = normalizeArticle(raw)
      expect(a.readingTimeMin).toBeGreaterThanOrEqual(3)
      expect(a.readingTimeMin).toBeLessThanOrEqual(12)
    }
  })

  it('maps sourceLabel correctly for each known source', () => {
    expect(normalizeArticle({ ...base, source: 'hacker_news' }).sourceLabel).toBe('Hacker News')
    expect(normalizeArticle({ ...base, source: 'spaceflight_news' }).sourceLabel).toBe(
      'Spaceflight News',
    )
    expect(normalizeArticle({ ...base, source: 'planet_forward' }).sourceLabel).toBe(
      'Planet Forward',
    )
    expect(normalizeArticle({ ...base, source: 'seed' }).sourceLabel).toBe('FeedSense')
  })

  it('supplies safe defaults for missing optional fields', () => {
    const a = normalizeArticle({
      id: 'm1',
      source: 'hacker_news',
      title: '  Trimmed title  ',
      url: 'https://example.com',
    })
    expect(a.title).toBe('Trimmed title') // trimmed
    expect(a.image).toBeNull() // default null
    expect(a.tags).toEqual([]) // default empty array
    expect(a.summary).toBeUndefined()
    expect(a.sourceText).toBeUndefined()
    // missing publishedAt defaults to a valid ISO timestamp
    expect(Number.isNaN(new Date(a.publishedAt).getTime())).toBe(false)
  })

  it('drops falsy tags', () => {
    const a = normalizeArticle({
      ...base,
      tags: ['Cities', '', 'Design'],
    })
    expect(a.tags).toEqual(['Cities', 'Design'])
  })

  it('a body-bearing article reads longer than a metadata-only one', () => {
    const rich = normalizeArticle({ ...base, sourceText: 'word '.repeat(800) })
    const thin = normalizeArticle({ ...base, sourceText: undefined, summary: undefined })
    expect(rich.readingTimeMin).toBeGreaterThanOrEqual(thin.readingTimeMin)
    expect(rich.readingTimeMin).toBeLessThanOrEqual(12)
  })
})

describe('normalizeAll — dedupe + drop invalid', () => {
  it('keeps every unique seed article', () => {
    const out = normalizeAll(SEED_ARTICLES)
    expect(out).toHaveLength(SEED_ARTICLES.length)
  })

  it('drops duplicate ids and titleless rows', () => {
    const raws: RawArticle[] = [
      { ...base, id: 'dup' },
      { ...base, id: 'dup' }, // duplicate id
      { ...base, id: 'notitle', title: '' }, // missing title
      { ...base, id: 'keep' },
    ]
    const out = normalizeAll(raws)
    expect(out.map((a) => a.id).sort()).toEqual(['dup', 'keep'])
  })
})

const base: RawArticle = {
  id: 'b1',
  source: 'planet_forward',
  title: 'Base title',
  url: 'https://example.com',
}
