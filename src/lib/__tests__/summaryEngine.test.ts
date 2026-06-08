import { describe, it, expect } from 'vitest'
import type { Article } from '../../types'
import { summarizeArticle, coverageMeta, hydrateSummary } from '../summaryEngine'
import { buildCorpus, bySeedId, normWs } from './helpers'

const corpus = buildCorpus()

function wc(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

describe('summaryEngine — full coverage on rich source text (PRD §6 / FR-36)', () => {
  const green = bySeedId(corpus, 'seed-green-cities')
  const result = summarizeArticle(green)

  it('returns coverage "full" for an article with rich sourceText', () => {
    expect(result.summaryCoverage).toBe('full')
  })

  it('summaryWordCount lands inside the 180–220 band (FR-36)', () => {
    expect(result.summaryWordCount).toBeGreaterThanOrEqual(180)
    expect(result.summaryWordCount).toBeLessThanOrEqual(220)
    // word count field agrees with the actual text
    expect(result.summaryWordCount).toBe(wc(result.readerSummary))
  })

  it('is EXTRACTED, not fabricated: every sentence is a substring of sourceText (FR-38)', () => {
    const source = normWs(green.sourceText ?? '')
    expect(source.length).toBeGreaterThan(0)

    // split the readerSummary on sentence boundaries the same way the engine joins them
    const fragments = result.readerSummary
      .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
      .map((s) => s.replace(/…$/, '').trim())
      .filter((s) => s.length > 25)

    expect(fragments.length).toBeGreaterThan(0)
    for (const frag of fragments) {
      expect(source).toContain(normWs(frag))
    }
  })

  it('extracts a "why it matters" line when the body earns one', () => {
    // green-cities source text contains "practical insight" / "takeaway"
    expect(result.summaryWhyItMatters).toBeTruthy()
    expect(normWs(green.sourceText ?? '')).toContain(normWs(result.summaryWhyItMatters ?? ''))
  })

  it('every rich-seed article summarizes to "full" within the band', () => {
    for (const a of corpus) {
      const r = summarizeArticle(a)
      // all seed articles ship substantial sourceText
      expect(r.summaryCoverage).toBe('full')
      expect(r.summaryWordCount).toBeGreaterThanOrEqual(180)
      expect(r.summaryWordCount).toBeLessThanOrEqual(220)
      const source = normWs(a.sourceText ?? '')
      const fragments = r.readerSummary
        .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
        .map((s) => s.replace(/…$/, '').trim())
        .filter((s) => s.length > 25)
      for (const frag of fragments) {
        expect(source).toContain(normWs(frag))
      }
    }
  })
})

describe('summaryEngine — honest partial coverage (PRD §6.3 / FR-38)', () => {
  it('source_summary_based when only a rich short summary exists, no padding to 200', () => {
    const a: Article = {
      id: 'x1',
      source: 'seed',
      sourceLabel: 'FeedSense',
      title: 'A modest dispatch on urban transit funding',
      summary:
        'City leaders approved a new transit funding package aimed at expanding bus routes and protected bike lanes across the metro region this year.',
      url: 'https://example.com',
      image: null,
      publishedAt: new Date().toISOString(),
      tags: ['Cities', 'Economics'],
      readingTimeMin: 4,
    }
    const r = summarizeArticle(a)
    expect(['source_summary_based', 'limited', 'metadata_only']).toContain(r.summaryCoverage)
    // must NOT pad to a fake 200-word body
    expect(r.summaryWordCount).toBeLessThan(80)
    // the summary it does produce must be grounded in the provided summary text
    expect(normWs(r.readerSummary)).toContain(normWs('transit funding package'))
  })

  it('metadata_only when there is title + tags only — short and honest', () => {
    const a: Article = {
      id: 'x2',
      source: 'hacker_news',
      sourceLabel: 'Hacker News',
      title: 'A headline with no body and no summary',
      url: 'https://example.com',
      image: null,
      publishedAt: new Date().toISOString(),
      tags: ['Software', 'Design'],
      readingTimeMin: 3,
    }
    const r = summarizeArticle(a)
    expect(r.summaryCoverage).toBe('metadata_only')
    expect(r.summaryWordCount).toBeLessThan(60)
    // honest: it names the source/tags and does not invent a body
    expect(r.readerSummary.toLowerCase()).toContain('hacker news')
    expect(r.readerSummary.toLowerCase()).toContain('open the original')
  })

  it('a short summary (<14 words) and no body is labeled limited, not full', () => {
    const a: Article = {
      id: 'x3',
      source: 'seed',
      sourceLabel: 'FeedSense',
      title: 'Tiny note',
      summary: 'A very brief note indeed.',
      url: 'https://example.com',
      image: null,
      publishedAt: new Date().toISOString(),
      tags: ['Culture'],
      readingTimeMin: 3,
    }
    const r = summarizeArticle(a)
    expect(r.summaryCoverage).toBe('limited')
    expect(r.summaryWordCount).toBeLessThan(80)
  })
})

describe('summaryEngine — coverageMeta labels', () => {
  it('maps each coverage level to the right human label + tone', () => {
    expect(coverageMeta('full')).toEqual({ label: 'Full summary', tone: 'full' })
    expect(coverageMeta('source_summary_based')).toEqual({
      label: 'Source-summary based',
      tone: 'partial',
    })
    expect(coverageMeta('limited')).toEqual({ label: 'Limited source text', tone: 'partial' })
    expect(coverageMeta('metadata_only')).toEqual({ label: 'Metadata only', tone: 'partial' })
  })
})

describe('summaryEngine — preview + hydrate', () => {
  it('summaryPreview is non-empty and short (<= ~30 words)', () => {
    for (const a of corpus) {
      const r = summarizeArticle(a)
      expect(r.summaryPreview.trim().length).toBeGreaterThan(0)
      expect(wc(r.summaryPreview)).toBeLessThanOrEqual(30)
    }
  })

  it('hydrateSummary writes all summary fields onto the article + a timestamp', () => {
    const a = { ...bySeedId(corpus, 'seed-zerog-food') }
    const before = Date.now()
    const out = hydrateSummary(a)
    expect(out.readerSummary).toBeTruthy()
    expect(out.summaryPreview).toBeTruthy()
    expect(out.summaryCoverage).toBe('full')
    expect(typeof out.summaryWordCount).toBe('number')
    expect(typeof out.summaryInputLength).toBe('number')
    expect(out.summaryGeneratedAt).toBeGreaterThanOrEqual(before)
  })
})
