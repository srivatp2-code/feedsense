import type { RawArticle } from '../../types'

/**
 * Hacker News adapter via the public Algolia HN API (CORS-enabled, no key).
 * HN rarely exposes article bodies, so coverage will usually be limited /
 * metadata-only — which the summary engine labels honestly.
 */
const HN_URL = 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20'

export async function fetchHackerNews(signal?: AbortSignal): Promise<RawArticle[]> {
  const res = await fetch(HN_URL, { signal })
  if (!res.ok) throw new Error(`HN ${res.status}`)
  const data = await res.json()
  const hits: any[] = data.hits ?? []
  return hits
    .filter((h) => h.title && (h.url || h.story_text))
    .map((h) => ({
      id: `hn-${h.objectID}`,
      source: 'hacker_news' as const,
      title: h.title as string,
      summary: h.story_text ? stripHtml(h.story_text).slice(0, 400) : undefined,
      sourceText: h.story_text ? stripHtml(h.story_text) : undefined,
      url: (h.url as string) || `https://news.ycombinator.com/item?id=${h.objectID}`,
      image: null,
      publishedAt: h.created_at as string,
      tags: deriveTags(h.title as string),
    }))
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim()
}

function deriveTags(title: string): string[] {
  const t = title.toLowerCase()
  const tags: string[] = []
  if (/\bai\b|machine learning|neural|llm|gpt|model/.test(t)) tags.push('Artificial Intelligence')
  if (/software|code|programming|open source|rust|linux|api|database/.test(t)) tags.push('Software')
  if (/research|study|science|physics|quantum/.test(t)) tags.push('Science & Research')
  if (/startup|funding|economy|market|business/.test(t)) tags.push('Economics')
  if (/design|ux|interface|typography/.test(t)) tags.push('Design')
  return tags.length ? tags : ['Software']
}
