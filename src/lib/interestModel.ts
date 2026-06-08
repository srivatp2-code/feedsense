import type {
  Article,
  InteractionEvent,
  InterestModel,
  ProfileEvolutionPoint,
  SessionMetrics,
  TopicWeight,
  VectorAxis,
  VectorPoint,
} from '../types'
import { AXIS_COLOR, TOPIC_BY_NAME, TOPICS, VECTOR_AXES } from './topics'

/**
 * interestModel — per-objective online weight vectors with decay (PRD §8.2).
 * Positive actions (like/save/open/dwell) push topic + source weights up;
 * negative (not_interested) pushes down. Every update applies a small decay so
 * the model keeps learning and stays "alive".
 */

const LEARN: Record<InteractionEvent['action'], number> = {
  like: 0.16,
  save: 0.2,
  open: 0.12,
  dwell: 0.08,
  summary_expand: 0.05,
  not_interested: -0.28,
}
const DECAY = 0.985

export function createInterestModel(): InterestModel {
  return {
    topicWeights: {},
    sourceWeights: {},
    interactions: 0,
    stability: 0,
    diversity: 0.42,
    confidence: 0,
    lastUpdated: Date.now(),
  }
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n))
}

/** Seed the model from cold-start topic chips (PRD §10 cold start). */
export function applyTopicSelection(model: InterestModel, topics: string[]): InterestModel {
  const next = { ...model, topicWeights: { ...model.topicWeights } }
  for (const t of topics) next.topicWeights[t] = (next.topicWeights[t] ?? 0) + 0.55
  next.interactions += topics.length
  return recompute(next)
}

/** Online update from a single interaction. */
export function updateModel(
  model: InterestModel,
  event: InteractionEvent,
  article: Article,
): InterestModel {
  const lr = LEARN[event.action]
  const topicWeights = { ...model.topicWeights }
  const sourceWeights = { ...model.sourceWeights }

  // gentle global decay keeps the vector moving
  for (const k of Object.keys(topicWeights)) topicWeights[k] *= DECAY

  // distribute the signal across the article's expressed topics by strength
  const vec = article.vector ?? {}
  const total = Object.values(vec).reduce((s, v) => s + v, 0) || 1
  for (const [topic, strength] of Object.entries(vec)) {
    topicWeights[topic] = (topicWeights[topic] ?? 0) + lr * (strength / total)
  }
  for (const t of event.topics) {
    topicWeights[t] = (topicWeights[t] ?? 0) + lr * 0.5
  }
  sourceWeights[event.source] = (sourceWeights[event.source] ?? 0) + lr * 0.6

  return recompute({
    ...model,
    topicWeights,
    sourceWeights,
    interactions: model.interactions + 1,
    lastUpdated: Date.now(),
  })
}

/** Recompute derived stability / diversity / confidence from the weight vector. */
function recompute(model: InterestModel): InterestModel {
  const weights = Object.values(model.topicWeights).filter((w) => w > 0.001)
  const n = weights.length
  // confidence rises with interactions, saturating
  const confidence = clamp01(1 - Math.exp(-model.interactions / 9))
  // stability: how concentrated the distribution is (inverse normalized entropy)
  let stability = 0.4
  if (n > 1) {
    const sum = weights.reduce((s, w) => s + w, 0) || 1
    const probs = weights.map((w) => w / sum)
    const entropy = -probs.reduce((s, p) => s + (p > 0 ? p * Math.log(p) : 0), 0)
    const maxEntropy = Math.log(n)
    stability = clamp01(1 - entropy / (maxEntropy || 1))
  }
  // blend with convergence so a brand-new model isn't "stable"
  stability = clamp01(0.35 + 0.65 * stability) * (0.5 + 0.5 * confidence)
  const diversity = clamp01(0.3 + 0.6 * (n / TOPICS.length))

  return { ...model, stability, diversity, confidence }
}

/** Normalized top weighted topics, strongest first (PRD §5.3). */
export function getTopTopics(model: InterestModel, limit = 6): TopicWeight[] {
  const entries = Object.entries(model.topicWeights).filter(([, w]) => w > 0.001)
  if (!entries.length) return []
  const max = Math.max(...entries.map(([, w]) => w)) || 1
  return entries
    .map(([topic, w]) => ({ topic, weight: Math.round((w / max) * 100) / 100 }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
}

/**
 * Project the interest model onto the 6 vector axes for the particle map.
 * Returns a cloud of points: bright, weighted points for active topics plus a
 * faint ambient halo so the map always looks alive (PRD §5.3).
 */
export function getVectorPoints(model: InterestModel, ambient = 220): VectorPoint[] {
  const points: VectorPoint[] = []
  const axisAngle = (axis: VectorAxis) => (VECTOR_AXES.indexOf(axis) / VECTOR_AXES.length) * Math.PI * 2 - Math.PI / 2

  // ambient halo — deterministic pseudo-random so it doesn't jump every render
  for (let i = 0; i < ambient; i++) {
    const axis = VECTOR_AXES[i % VECTOR_AXES.length]
    const a = axisAngle(axis) + (rand(i * 7.3) - 0.5) * 0.9
    const r = 0.12 + rand(i * 2.1) * 0.85
    points.push({ topic: '', axis, weight: 0.05 + rand(i) * 0.08, x: Math.cos(a) * r, y: Math.sin(a) * r })
  }

  // active topic points — clustered around their axis, radius scaled by weight
  const max = Math.max(0.001, ...Object.values(model.topicWeights))
  Object.entries(model.topicWeights).forEach(([topic, w], idx) => {
    if (w <= 0.001) return
    const def = TOPIC_BY_NAME[topic]
    if (!def) return
    const norm = w / max
    const count = 6 + Math.round(norm * 26)
    const base = axisAngle(def.axis)
    for (let i = 0; i < count; i++) {
      const a = base + (rand(idx * 13 + i) - 0.5) * 0.7
      const r = 0.2 + norm * 0.7 * (0.6 + rand(idx + i) * 0.4)
      points.push({ topic, axis: def.axis, weight: 0.4 + norm * 0.6, x: Math.cos(a) * r, y: Math.sin(a) * r })
    }
  })
  return points
}

export function axisColor(axis: VectorAxis): string {
  return AXIS_COLOR[axis]
}

/** Deterministic [0,1) pseudo-random from a seed (stable map). */
function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Local-only session metrics for the left rail (PRD §5.3). */
export function getSessionMetrics(
  model: InterestModel,
  history: InteractionEvent[],
  feedSize: number,
): SessionMetrics {
  const opens = history.filter((h) => h.action === 'open' || h.action === 'dwell').length
  const seen = Math.max(feedSize, history.length, 1)
  const readThroughRate = clamp01(0.35 + opens / (seen + 4))
  const discoveryRate = model.diversity
  const profileStability = model.stability
  return {
    readThroughRate,
    discoveryRate,
    profileStability,
    readThroughTrend: 8,
    discoveryTrend: 11,
    stabilityTrend: 5,
  }
}

/** Synthetic-but-stable profile evolution sparkline (local only). */
export function getProfileEvolution(model: InterestModel): ProfileEvolutionPoint[] {
  const labels = ['May 10', 'May 17', 'May 24', 'May 31', 'Jun 7']
  return labels.map((label, i) => {
    const t = i / (labels.length - 1)
    return {
      label,
      stability: clamp01(0.45 + t * model.stability * 0.6 + (rand(i) - 0.5) * 0.08),
      diversity: clamp01(0.5 + (rand(i + 3) - 0.5) * 0.12 + model.diversity * 0.2),
      confidence: clamp01(0.35 + t * model.confidence * 0.7 + (rand(i + 9) - 0.5) * 0.06),
    }
  })
}
