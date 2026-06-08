import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { RankedArticle, WhyReason } from '../types'
import { useFeedStore } from '../state/useFeedStore'
import { relatedTopics, recentSignals } from '../lib/whyEngine'
import { IconBolt, IconClose, IconShield, IconSparkle } from './icons'
import './WhyPanel.css'

type Tab = 'reasons' | 'topics' | 'signals'

const TABS: { id: Tab; label: string }[] = [
  { id: 'reasons', label: 'Top Reasons' },
  { id: 'topics', label: 'Related Topics' },
  { id: 'signals', label: 'Recent Signals' },
]

function scoreTone(score: number): string {
  return score >= 0.75 ? 'match-high' : score >= 0.5 ? 'match-mid' : 'match-low'
}

function impactClass(impact: WhyReason['impact']): string {
  return impact === 'High' ? 'wp-imp-high' : impact === 'Medium' ? 'wp-imp-mid' : 'wp-imp-low'
}

/**
 * "Why am I seeing this?" explanation surface (PRD §5.4). Persistent right-column
 * panel. Explains the selected (or top) feed item with a feature-attribution
 * table, related topics, recent local signals, and an always-on privacy note.
 */
export function WhyPanel() {
  const reduce = useReducedMotion()
  const feed = useFeedStore((s) => s.feed)
  const whyArticleId = useFeedStore((s) => s.whyArticleId)
  const model = useFeedStore((s) => s.model)
  const closeWhy = useFeedStore((s) => s.closeWhy)
  const [tab, setTab] = useState<Tab>('reasons')

  if (feed.length === 0) return null

  const item: RankedArticle = feed.find((a) => a.article.id === whyArticleId) ?? feed[0]
  const { article } = item
  const pct = Math.round(item.matchScore * 100)
  const tone = scoreTone(item.matchScore)
  const topics = relatedTopics(article)
  const signals = recentSignals(article, model)

  return (
    <section className="wp panel" aria-label="Why am I seeing this">
      <header className="wp-head row between gap-2">
        <div className="row gap-2">
          <span className="wp-head-icon" aria-hidden="true">
            <IconSparkle width={16} height={16} />
          </span>
          <h2 className="wp-title">Why am I seeing this?</h2>
        </div>
        {whyArticleId && (
          <button type="button" className="icon-btn wp-close" aria-label="Close explanation" onClick={closeWhy}>
            <IconClose width={16} height={16} />
          </button>
        )}
      </header>

      <div className="wp-article row gap-3">
        <div className="wp-thumb" aria-hidden="true">
          {article.image ? (
            <img src={article.image} alt="" loading="lazy" />
          ) : (
            <span className="wp-thumb-fallback" />
          )}
        </div>
        <div className="wp-article-meta col grow">
          <h3 className="wp-article-title">{article.title}</h3>
          <div className="wp-article-sub row gap-2 meta num">
            <span>{article.sourceLabel}</span>
            <span className="wp-dot" aria-hidden="true">·</span>
            <span>{article.readingTimeMin} min read</span>
          </div>
        </div>
        <div className="wp-score" role="img" aria-label={`${pct} percent match`}>
          <span className={`wp-score-value num ${tone}`}>
            {pct}
            <span className="wp-score-pct">%</span>
          </span>
          <span className="wp-score-label eyebrow">Match</span>
        </div>
      </div>

      {item.isExploration && (
        <div className="wp-exploration row gap-2">
          <IconBolt className="wp-exploration-icon" width={15} height={15} aria-hidden="true" />
          <span>This exploration setting influenced the recommendation.</span>
        </div>
      )}

      <div className="wp-tabs" role="tablist" aria-label="Explanation detail">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            id={`wp-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`wp-panel-${t.id}`}
            className={`wp-tab${tab === t.id ? ' wp-tab-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="wp-body">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            id={`wp-panel-${tab}`}
            aria-labelledby={`wp-tab-${tab}`}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === 'reasons' && (
              <ul className="wp-reasons" aria-label="Top contributing reasons">
                {item.reasons.map((r, i) => (
                  <li className="wp-reason" key={`${r.kind}-${i}`}>
                    <span className="wp-reason-num num dimmer">{i + 1}</span>
                    <span className="wp-reason-main col">
                      <span className="wp-reason-feature">{r.feature}</span>
                      <span className="wp-reason-detail dim">{r.detail}</span>
                    </span>
                    <span className={`wp-reason-impact ${impactClass(r.impact)}`}>{r.impact}</span>
                    <span className="wp-reason-value col">
                      <span className="meter wp-reason-meter" aria-hidden="true">
                        <motion.span
                          initial={reduce ? false : { width: 0 }}
                          animate={{ width: `${Math.round(r.value * 100)}%` }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : i * 0.04 }}
                        />
                      </span>
                      <span className="wp-reason-num-val num dimmer">{r.value.toFixed(2)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {tab === 'topics' && (
              <div className="wp-topics row wrap gap-2">
                {topics.map((t) => (
                  <span key={t} className="chip chip-topic">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {tab === 'signals' && (
              <ul className="wp-signals" aria-label="Recent local signals">
                {signals.map((s, i) => (
                  <li className="wp-signal row gap-2" key={i}>
                    <span className="wp-signal-bullet" aria-hidden="true" />
                    <span className="dim">{s}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="wp-privacy row gap-2">
        <IconShield className="wp-privacy-icon" width={15} height={15} aria-hidden="true" />
        <span className="wp-privacy-text grow">
          All calculations are performed on your device. No personal data leaves your browser.
        </span>
        <button type="button" className="btn btn-ghost wp-learn">
          Learn more
        </button>
      </div>
    </section>
  )
}
