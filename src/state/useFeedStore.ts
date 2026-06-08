import { create } from 'zustand'
import type {
  Article,
  ExplorationState,
  FeedbackAction,
  InteractionEvent,
  InterestModel,
  ProfileEvolutionPoint,
  RankedArticle,
  SessionMetrics,
  TopicWeight,
  VectorPoint,
} from '../types'
import { embedCorpus } from '../lib/embeddingEngine'
import { buildRankedFeed } from '../lib/feedPipeline'
import {
  applyTopicSelection,
  createInterestModel,
  getProfileEvolution,
  getSessionMetrics,
  getTopTopics,
  getVectorPoints,
  updateModel,
} from '../lib/interestModel'
import { normalizeAll } from '../lib/normalizeArticle'
import { loadSources } from '../lib/sourceAdapters'
import { clearState, loadState, saveState, storageAvailable } from '../lib/localStore'
import { hydrateSummary } from '../lib/summaryEngine'
import { topicsForArticle } from '../lib/embeddingEngine'

/** Exploration dial states (PRD §7.2). */
export const EXPLORATION_STATES: { min: number; label: string; helper: string }[] = [
  { min: 0, label: 'Mostly familiar', helper: 'Stay close to topics you already like.' },
  { min: 0.25, label: 'Balanced', helper: 'A steady mix of relevance and discovery.' },
  { min: 0.5, label: 'Surprise', helper: 'Open the feed to new perspectives.' },
  { min: 0.8, label: 'Wild discovery', helper: 'Explore far outside your usual profile.' },
]

export function explorationFor(epsilon: number): ExplorationState {
  const s = [...EXPLORATION_STATES].reverse().find((x) => epsilon >= x.min) ?? EXPLORATION_STATES[0]
  return { epsilon, label: s.label, helper: s.helper }
}

export type NavId = 'home' | 'explore' | 'profile' | 'insights' | 'settings'

interface FeedState {
  // lifecycle
  loading: boolean
  coldStart: boolean
  ready: boolean
  usedFallback: boolean
  liveSources: string[]

  // data
  pool: Article[]
  feed: RankedArticle[]

  // model
  model: InterestModel
  epsilon: number
  history: InteractionEvent[]

  // derived (recomputed on change)
  topTopics: TopicWeight[]
  vectorPoints: VectorPoint[]
  sessionMetrics: SessionMetrics
  profileEvolution: ProfileEvolutionPoint[]

  // UI
  activeNav: NavId
  whyArticleId: string | null
  profileOpen: boolean
  settingsOpen: boolean
  expandedSummaryIds: string[]
  savedIds: string[]
  hiddenIds: string[]
  persistenceEnabled: boolean
  storageOk: boolean

  // actions
  init: () => Promise<void>
  chooseTopics: (topics: string[]) => void
  skipColdStart: () => void
  setEpsilon: (e: number) => void
  feedback: (articleId: string, action: FeedbackAction) => void
  openWhy: (articleId: string) => void
  closeWhy: () => void
  setProfileOpen: (open: boolean) => void
  setSettingsOpen: (open: boolean) => void
  setNav: (id: NavId) => void
  toggleSummary: (articleId: string) => void
  togglePersistence: () => void
  refresh: () => Promise<void>
  reset: () => void
}

function deriveAll(state: {
  model: InterestModel
  history: InteractionEvent[]
  feed: RankedArticle[]
}) {
  return {
    topTopics: getTopTopics(state.model, 6),
    vectorPoints: getVectorPoints(state.model),
    sessionMetrics: getSessionMetrics(state.model, state.history, state.feed.length),
    profileEvolution: getProfileEvolution(state.model),
  }
}

export const useFeedStore = create<FeedState>((set, get) => ({
  loading: true,
  coldStart: false,
  ready: false,
  usedFallback: false,
  liveSources: [],
  pool: [],
  feed: [],
  model: createInterestModel(),
  epsilon: 0.35, // PRD open decision -> Balanced default
  history: [],
  topTopics: [],
  vectorPoints: getVectorPoints(createInterestModel()),
  sessionMetrics: getSessionMetrics(createInterestModel(), [], 0),
  profileEvolution: getProfileEvolution(createInterestModel()),
  activeNav: 'home',
  whyArticleId: null,
  profileOpen: false,
  settingsOpen: false,
  expandedSummaryIds: [],
  savedIds: [],
  hiddenIds: [],
  persistenceEnabled: false,
  storageOk: storageAvailable(),

  init: async () => {
    set({ loading: true })
    const { articles, liveSources, usedFallback } = await loadSources()
    const pool = embedCorpus(normalizeAll(articles))

    // restore persisted model if the user previously opted in
    const persisted = loadState()
    let model = createInterestModel()
    let epsilon = get().epsilon
    let savedIds: string[] = []
    let selectedTopics: string[] = []
    let history: InteractionEvent[] = []
    let persistenceEnabled = false
    let coldStart = true

    if (persisted) {
      model = persisted.model
      epsilon = persisted.epsilon ?? epsilon
      savedIds = persisted.savedIds ?? []
      selectedTopics = persisted.selectedTopics ?? []
      history = persisted.history ?? []
      persistenceEnabled = true
      coldStart = selectedTopics.length === 0 && model.interactions === 0
    }

    const feed = buildRankedFeed(pool, model, epsilon)

    set({
      pool,
      feed,
      model,
      epsilon,
      savedIds,
      history,
      persistenceEnabled,
      liveSources,
      usedFallback,
      coldStart,
      loading: false,
      ready: true,
      ...deriveAll({ model, history, feed }),
    })

    // progressively hydrate summaries off the critical path (PRD §6.4 / FR-39)
    scheduleHydration(get, set)
  },

  chooseTopics: (topics) => {
    const model = applyTopicSelection(get().model, topics)
    const feed = buildRankedFeed(get().pool, model, get().epsilon)
    set({ model, feed, coldStart: false, ...deriveAll({ model, history: get().history, feed }) })
    persistIfEnabled(get)
  },

  skipColdStart: () => {
    // start in higher exploration mode (PRD §10 cold start)
    const epsilon = 0.62
    const feed = buildRankedFeed(get().pool, get().model, epsilon)
    set({ coldStart: false, epsilon, feed })
    persistIfEnabled(get)
  },

  setEpsilon: (e) => {
    const epsilon = Math.max(0, Math.min(1, e))
    const feed = buildRankedFeed(get().pool, get().model, epsilon)
    set({ epsilon, feed, ...deriveAll({ model: get().model, history: get().history, feed }) })
    persistIfEnabled(get)
  },

  feedback: (articleId, action) => {
    const article = get().pool.find((a) => a.id === articleId)
    if (!article) return
    const event: InteractionEvent = {
      articleId,
      action,
      topics: topicsForArticle(article, 3),
      source: article.source,
      ts: Date.now(),
    }
    const model = updateModel(get().model, event, article)
    const history = [...get().history, event]

    let hiddenIds = get().hiddenIds
    let savedIds = get().savedIds
    if (action === 'not_interested') hiddenIds = [...hiddenIds, articleId]
    if (action === 'save') {
      savedIds = savedIds.includes(articleId)
        ? savedIds.filter((id) => id !== articleId)
        : [...savedIds, articleId]
    }

    const visible = get().pool.filter((a) => !hiddenIds.includes(a.id))
    const feed = buildRankedFeed(visible, model, get().epsilon)

    set({ model, history, hiddenIds, savedIds, feed, ...deriveAll({ model, history, feed }) })
    persistIfEnabled(get)
  },

  openWhy: (articleId) => set({ whyArticleId: articleId }),
  closeWhy: () => set({ whyArticleId: null }),
  setProfileOpen: (open) => set({ profileOpen: open }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setNav: (id) =>
    set({
      activeNav: id,
      profileOpen: id === 'profile' ? true : get().profileOpen,
      settingsOpen: id === 'settings' ? true : get().settingsOpen,
    }),

  toggleSummary: (articleId) => {
    const open = get().expandedSummaryIds.includes(articleId)
    set({
      expandedSummaryIds: open
        ? get().expandedSummaryIds.filter((id) => id !== articleId)
        : [...get().expandedSummaryIds, articleId],
    })
    if (!open) get().feedback(articleId, 'summary_expand')
  },

  togglePersistence: () => {
    const enabled = !get().persistenceEnabled
    set({ persistenceEnabled: enabled })
    if (enabled) persistIfEnabled(get)
    else clearState()
  },

  refresh: async () => {
    set({ loading: true })
    const { articles, liveSources, usedFallback } = await loadSources()
    const pool = embedCorpus(normalizeAll(articles))
    const visible = pool.filter((a) => !get().hiddenIds.includes(a.id))
    const feed = buildRankedFeed(visible, get().model, get().epsilon)
    set({ pool, feed, liveSources, usedFallback, loading: false, ...deriveAll({ model: get().model, history: get().history, feed }) })
    scheduleHydration(get, set)
  },

  reset: () => {
    clearState()
    const model = createInterestModel()
    const feed = buildRankedFeed(get().pool, model, 0.35)
    set({
      model,
      epsilon: 0.35,
      history: [],
      savedIds: [],
      hiddenIds: [],
      expandedSummaryIds: [],
      coldStart: true,
      persistenceEnabled: false,
      feed,
      ...deriveAll({ model, history: [], feed }),
    })
  },
}))

// ---- helpers --------------------------------------------------------------

function persistIfEnabled(get: () => FeedState) {
  const s = get()
  if (!s.persistenceEnabled) return
  saveState({
    model: s.model,
    epsilon: s.epsilon,
    savedIds: s.savedIds,
    selectedTopics: [],
    history: s.history.slice(-50),
  })
}

/**
 * Hydrate per-article summaries progressively in idle time so first feed paint
 * stays under 2s (PRD §8.4 / FR-39). Mutates pool articles in place and nudges
 * the feed so cards re-render with their summaries.
 */
function scheduleHydration(get: () => FeedState, set: (p: Partial<FeedState>) => void) {
  const pool = get().pool
  const idle: (cb: () => void) => void =
    typeof (window as any).requestIdleCallback === 'function'
      ? (cb) => (window as any).requestIdleCallback(cb, { timeout: 400 })
      : (cb) => setTimeout(cb, 0)

  let i = 0
  const step = () => {
    const start = performance.now()
    // process a small batch per idle slice, keep each slice well under 100ms
    while (i < pool.length && performance.now() - start < 24) {
      if (!pool[i].readerSummary) hydrateSummary(pool[i])
      i++
    }
    if (i < pool.length) {
      idle(step)
    } else {
      // all hydrated — refresh feed references so memoized cards update
      set({ feed: [...get().feed] })
    }
  }
  idle(step)
}
