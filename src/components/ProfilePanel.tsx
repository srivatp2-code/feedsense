import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { ProfileEvolutionPoint } from '../types'
import { useFeedStore } from '../state/useFeedStore'
import { InterestVectorMap } from './InterestVectorMap'
import { IconBolt, IconShield } from './icons'
import './ProfilePanel.css'

type Tab = 'overview' | 'topics' | 'signals' | 'history'

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'topics', label: 'Topics' },
  { id: 'signals', label: 'Signals' },
  { id: 'history', label: 'History' },
]

function pct(n: number): number {
  return Math.round(n * 100)
}

/** "Your Interest Profile" right-column panel (PRD §5.5). */
export function ProfilePanel() {
  const reduce = useReducedMotion()
  const model = useFeedStore((s) => s.model)
  const vectorPoints = useFeedStore((s) => s.vectorPoints)
  const topTopics = useFeedStore((s) => s.topTopics)
  const profileEvolution = useFeedStore((s) => s.profileEvolution)
  const [tab, setTab] = useState<Tab>('overview')

  const dimensions = 1248 + model.interactions

  return (
    <section className="pp panel" aria-label="Your interest profile">
      <header className="pp-head row between gap-2">
        <div className="row gap-2">
          <span className="pp-head-icon" aria-hidden="true">
            <IconBolt width={16} height={16} />
          </span>
          <h2 className="pp-title">Your Interest Profile</h2>
        </div>
        <label className="pp-range">
          <span className="sr-only">Time range</span>
          <select className="pp-select" defaultValue="all" aria-label="Time range">
            <option value="all">All time</option>
            <option value="30">Last 30 days</option>
            <option value="7">Last 7 days</option>
          </select>
        </label>
      </header>

      <div className="pp-tabs" role="tablist" aria-label="Profile detail">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            id={`pp-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`pp-panel-${t.id}`}
            className={`pp-tab${tab === t.id ? ' pp-tab-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="pp-body">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            id={`pp-panel-${tab}`}
            aria-labelledby={`pp-tab-${tab}`}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === 'overview' && (
              <div className="pp-overview col gap-4">
                <div className="pp-map-wrap">
                  <div className="pp-map-head row between">
                    <span className="eyebrow">Interest Vector Map</span>
                    <LivePill />
                  </div>
                  <InterestVectorMap points={vectorPoints} height={180} />
                </div>

                <div className="pp-section">
                  <div className="eyebrow pp-section-title">Top Topics</div>
                  <TopicBars topics={topTopics} reduce={!!reduce} />
                </div>

                <div className="pp-stats row gap-2">
                  <Stat value={dimensions.toLocaleString()} label="Dimensions" />
                  <Stat value={`${pct(model.stability)}%`} label="Stability" />
                  <Stat value="+5%" label="Since yesterday" accent />
                </div>

                <div className="pp-section">
                  <div className="pp-section-title row between">
                    <span className="eyebrow">Profile Evolution</span>
                    <LivePill />
                  </div>
                  <EvolutionChart points={profileEvolution} reduce={!!reduce} />
                  <div className="pp-legend row gap-3 meta">
                    <LegendDot color="var(--purple)" label="Stability" />
                    <LegendDot color="var(--cyan)" label="Diversity" />
                    <LegendDot color="var(--green)" label="Confidence" />
                  </div>
                </div>
              </div>
            )}

            {tab === 'topics' && (
              <div className="pp-topics col gap-3">
                <TopicBars topics={topTopics} reduce={!!reduce} showAll />
                <div className="pp-note panel-soft">
                  <p className="dim">
                    Direct tuning — increase, decrease, mute, or reset individual topics — arrives in a
                    later phase.
                  </p>
                  <div className="pp-tune-row row gap-2" aria-hidden="true">
                    {['Increase', 'Decrease', 'Mute', 'Reset'].map((c) => (
                      <span key={c} className="chip pp-tune-chip">
                        {c}
                        <span className="pp-soon">soon</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'signals' && (
              <div className="pp-signals col gap-3">
                <SignalMeter label="Interactions" value={model.interactions} max={Math.max(20, model.interactions)} display={String(model.interactions)} reduce={!!reduce} />
                <SignalMeter label="Confidence" value={model.confidence} max={1} display={`${pct(model.confidence)}%`} reduce={!!reduce} />
                <SignalMeter label="Stability" value={model.stability} max={1} display={`${pct(model.stability)}%`} reduce={!!reduce} />
                <SignalMeter label="Diversity" value={model.diversity} max={1} display={`${pct(model.diversity)}%`} reduce={!!reduce} />
              </div>
            )}

            {tab === 'history' && (
              <div className="pp-history col gap-3">
                <div className="pp-privacy row gap-2">
                  <IconShield className="pp-privacy-icon" width={15} height={15} aria-hidden="true" />
                  <span className="dim">History is local-only and never leaves your device.</span>
                </div>
                <ul className="pp-trail" aria-label="Local activity trail">
                  {SAMPLE_TRAIL.map((e, i) => (
                    <li className="pp-trail-item row gap-3" key={i}>
                      <span className="pp-trail-dot" aria-hidden="true" />
                      <span className="col grow">
                        <span className="pp-trail-event">{e.event}</span>
                        <span className="pp-trail-when meta">{e.when}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- subviews */

function LivePill() {
  return (
    <span className="pp-live row gap-2" aria-label="Live">
      <span className="dot pp-live-dot" aria-hidden="true" />
      Live
    </span>
  )
}

function Stat({ value, label, accent = false }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="pp-stat panel-soft col">
      <span className={`pp-stat-value num${accent ? ' pp-stat-accent' : ''}`}>{value}</span>
      <span className="pp-stat-label meta">{label}</span>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="pp-legend-item row gap-2">
      <span className="pp-legend-dot" style={{ background: color }} aria-hidden="true" />
      {label}
    </span>
  )
}

function TopicBars({
  topics,
  reduce,
  showAll = false,
}: {
  topics: { topic: string; weight: number }[]
  reduce: boolean
  showAll?: boolean
}) {
  if (topics.length === 0) {
    return <p className="dim pp-empty">Your top topics appear here as you read and react.</p>
  }
  const list = showAll ? topics : topics.slice(0, 5)
  return (
    <ul className="pp-bars" aria-label="Top topics by weight">
      {list.map((t, i) => (
        <li className="pp-bar-row" key={t.topic}>
          <span className="pp-bar-label">{t.topic}</span>
          <span className="meter pp-bar-meter" aria-hidden="true">
            <motion.span
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${Math.round(t.weight * 100)}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : i * 0.04 }}
            />
          </span>
          <span className="pp-bar-val num dimmer">{t.weight.toFixed(2)}</span>
        </li>
      ))}
    </ul>
  )
}

function SignalMeter({
  label,
  value,
  max,
  display,
  reduce,
}: {
  label: string
  value: number
  max: number
  display: string
  reduce: boolean
}) {
  const w = Math.max(0, Math.min(100, (value / (max || 1)) * 100))
  return (
    <div className="pp-signal">
      <div className="row between">
        <span className="pp-signal-label">{label}</span>
        <span className="num dim">{display}</span>
      </div>
      <span className="meter pp-signal-meter" aria-hidden="true">
        <motion.span
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${w}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </span>
    </div>
  )
}

/** Inline multi-line SVG sparkline for stability / diversity / confidence. */
function EvolutionChart({ points, reduce }: { points: ProfileEvolutionPoint[]; reduce: boolean }) {
  const W = 320
  const H = 96
  const PAD_X = 6
  const PAD_Y = 10
  const n = points.length
  if (n < 2) return null

  const x = (i: number) => PAD_X + (i / (n - 1)) * (W - PAD_X * 2)
  const y = (v: number) => PAD_Y + (1 - v) * (H - PAD_Y * 2)

  const series: { key: keyof ProfileEvolutionPoint; color: string }[] = [
    { key: 'stability', color: 'var(--purple)' },
    { key: 'diversity', color: 'var(--cyan)' },
    { key: 'confidence', color: 'var(--green)' },
  ]

  const path = (key: keyof ProfileEvolutionPoint) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p[key] as number).toFixed(1)}`).join(' ')

  return (
    <div className="pp-chart">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label="Profile evolution over time">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={PAD_X} x2={W - PAD_X} y1={y(g)} y2={y(g)} className="pp-chart-grid" />
        ))}
        {series.map((s) => (
          <motion.path
            key={s.key}
            d={path(s.key)}
            fill="none"
            stroke={s.color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </svg>
      <div className="pp-chart-axis row between meta">
        <span>{points[0].label}</span>
        <span>{points[n - 1].label}</span>
      </div>
    </div>
  )
}

const SAMPLE_TRAIL: { event: string; when: string }[] = [
  { event: 'Liked “On-device inference at the edge”', when: 'Today · 09:14' },
  { event: 'Adjusted exploration to Balanced', when: 'Today · 08:52' },
  { event: 'Saved a story on Sustainable Tech', when: 'Yesterday · 21:03' },
  { event: 'Opened 4 articles from Spaceflight News', when: 'Yesterday · 19:40' },
  { event: 'Marked a Software story not interested', when: '2 days ago · 12:18' },
]
