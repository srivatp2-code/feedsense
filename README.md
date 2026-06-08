# FeedSense — Dark Intelligence

> Transparent recommendations. Private by design. You're in control.

A client-side personalized news feed that learns what you care about in real time, ranks
articles with a **transparent multi-objective recommendation formula**, and explains every
recommendation. No login. No backend. No database. Your interest model lives on your device
and never leaves the browser.

Built from the FeedSense PRD v1.2 (Dark Intelligence + per-article 200-word Reader Summaries).

## Highlights

- **Glass-box ranking** — live interest vector, top weighted topics, match scores, and a
  per-card "Why am I seeing this?" attribution table. Every signal is visible.
- **Exploration dial** — a first-class control, not a hidden parameter. Slide from
  *Familiar* to *Surprise* (ε-greedy) and watch the feed re-rank.
- **Per-article Reader Summary** — every card carries its own 180–220 word summary,
  generated on-device with honest coverage labels (full / source-summary based /
  metadata-only / limited). It never fabricates to hit a word count.
- **Private by default** — all learning is on-device; persistence is opt-in and local-only.
- **Live + resilient** — pulls Hacker News and Spaceflight News, with a bundled seed pool
  as an offline fallback.

## Tech

Vite · React 18 · TypeScript · Zustand · Framer Motion · canvas particle map.

```bash
npm install
npm run dev      # local dev server
npm test         # engine unit tests (Vitest)
npm run build    # production build -> dist/
```

## How it works (`src/lib/`)

`embeddingEngine` (TF-IDF) → `interestModel` (online weights + decay) → `ranker`
(value formula) → `explorer` (ε-greedy) → `diversity` (MMR) → `whyEngine` (attribution),
orchestrated by `feedPipeline`. The headline `summaryEngine` produces the source-aware
per-article Reader Summary. State lives in `src/state/useFeedStore.ts`.

---

_All processing happens in your browser. No account. No tracking. No personal model in the cloud._
