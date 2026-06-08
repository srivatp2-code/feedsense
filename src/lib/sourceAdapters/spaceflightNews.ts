import type { RawArticle } from '../../types'

/**
 * Spaceflight News API v4 adapter (CORS-enabled, no key). Provides a real
 * source summary + image, so coverage is usually "source_summary_based".
 */
const SFN_URL = 'https://api.spaceflightnewsapi.net/v4/articles/?limit=20&ordering=-published_at'

export async function fetchSpaceflightNews(signal?: AbortSignal): Promise<RawArticle[]> {
  const res = await fetch(SFN_URL, { signal })
  if (!res.ok) throw new Error(`SFN ${res.status}`)
  const data = await res.json()
  const results: any[] = data.results ?? []
  return results
    .filter((r) => r.title)
    .map((r) => ({
      id: `sfn-${r.id}`,
      source: 'spaceflight_news' as const,
      title: r.title as string,
      summary: r.summary ? String(r.summary).trim() : undefined,
      sourceText: r.summary ? String(r.summary).trim() : undefined,
      url: r.url as string,
      image: (r.image_url as string) || null,
      publishedAt: (r.published_at as string) ?? new Date().toISOString(),
      tags: deriveTags(`${r.title} ${r.summary ?? ''}`),
    }))
}

function deriveTags(text: string): string[] {
  const t = text.toLowerCase()
  const tags: string[] = ['Space Exploration']
  if (/research|study|science|experiment/.test(t)) tags.push('Science & Research')
  if (/climate|earth|environment|sustainab/.test(t)) tags.push('Sustainable Tech')
  if (/satellite|software|data|ai/.test(t)) tags.push('Software')
  return tags.slice(0, 3)
}
