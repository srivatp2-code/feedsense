import { motion, useReducedMotion } from 'framer-motion'
import type { RankedArticle } from '../types'
import { topicsForArticle } from '../lib/embeddingEngine'
import { axisColor } from '../lib/interestModel'
import { TOPIC_BY_NAME } from '../lib/topics'
import { useFeedStore } from '../state/useFeedStore'
import { ArticleSummaryBlock } from './ArticleSummaryBlock'
import { MatchScore } from './MatchScore'
import {
  IconChevron,
  IconExternal,
  IconGlobe,
  IconLike,
  IconSave,
  IconDismiss,
} from './icons'
import './ArticleCard.css'

/** Tint for the generated placeholder block, from the article's top topic axis. */
function placeholderTint(topic: string | undefined): string {
  if (!topic) return '#8b5cf6'
  const def = TOPIC_BY_NAME[topic]
  return def ? axisColor(def.axis) : '#8b5cf6'
}

export function ArticleCard({ item }: { item: RankedArticle }) {
  const reduce = useReducedMotion()
  const { article } = item

  const savedIds = useFeedStore((s) => s.savedIds)
  const feedback = useFeedStore((s) => s.feedback)
  const openWhy = useFeedStore((s) => s.openWhy)

  const isSaved = savedIds.includes(article.id)

  const topics = article.tags.length ? article.tags.slice(0, 2) : topicsForArticle(article, 2)
  const topTopic = topicsForArticle(article, 1)[0]
  const tint = placeholderTint(topTopic)
  const initial = article.sourceLabel.charAt(0).toUpperCase()

  const openOriginal = () => {
    feedback(article.id, 'open')
    window.open(article.url, '_blank', 'noopener,noreferrer')
  }

  return (
    <motion.article
      className={`card panel${item.isExploration ? ' card-explore' : ''}`}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* media */}
      <div className="card-media">
        {article.image ? (
          <img src={article.image} alt="" loading="lazy" className="card-img" />
        ) : (
          <div
            className="card-img card-img-gen"
            aria-hidden="true"
            style={{
              background: `radial-gradient(120% 120% at 25% 15%, ${tint}55 0%, transparent 60%), linear-gradient(150deg, ${tint}22 0%, rgba(8,12,22,0.9) 70%)`,
            }}
          >
            <span className="card-img-initial" style={{ color: tint }}>
              {initial}
            </span>
          </div>
        )}
      </div>

      {/* content */}
      <div className="card-body">
        <div className="card-top between">
          <div className="card-tags row gap-2 wrap">
            {item.isExploration && (
              <span className="chip chip-cyan card-explore-chip" title={item.explorationReason}>
                Exploration pick
              </span>
            )}
            {topics.map((t) => (
              <span className="chip chip-topic" key={t}>
                {t}
              </span>
            ))}
          </div>
          <MatchScore score={item.matchScore} />
        </div>

        <h3 className="card-title">
          <a href={article.url} target="_blank" rel="noopener noreferrer" onClick={() => feedback(article.id, 'open')}>
            {article.title}
          </a>
        </h3>

        {article.summary && <p className="card-desc dim">{article.summary}</p>}

        {item.isExploration && item.explorationReason && (
          <p className="card-explore-reason meta">{item.explorationReason}</p>
        )}

        <ArticleSummaryBlock article={article} />

        <div className="card-meta row gap-2 meta">
          <span className="card-source row gap-2">
            <IconGlobe width={14} height={14} className="card-source-icon" />
            {article.sourceLabel}
          </span>
          <span className="dimmer">·</span>
          <span className="num dimmer">{article.readingTimeMin} min read</span>
        </div>

        <div className="card-actions between">
          <div className="row gap-2">
            <button
              type="button"
              className="icon-btn"
              aria-label="Like this article"
              onClick={() => feedback(article.id, 'like')}
            >
              <IconLike />
            </button>
            <button
              type="button"
              className={`icon-btn${isSaved ? ' active-save' : ''}`}
              aria-label={isSaved ? 'Remove from saved' : 'Save for later'}
              aria-pressed={isSaved}
              onClick={() => feedback(article.id, 'save')}
            >
              <IconSave />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Not interested"
              onClick={() => feedback(article.id, 'not_interested')}
            >
              <IconDismiss />
            </button>
          </div>

          <div className="row gap-2">
            <button type="button" className="btn btn-ghost card-open" onClick={openOriginal}>
              <IconExternal width={15} height={15} />
              <span>Open original</span>
            </button>
            <button
              type="button"
              className="card-why"
              aria-label="Why am I seeing this article?"
              onClick={() => openWhy(article.id)}
            >
              <span>Why this?</span>
              <IconChevron width={15} height={15} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
