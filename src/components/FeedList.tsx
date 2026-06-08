import { motion, useReducedMotion } from 'framer-motion'
import { useFeedStore } from '../state/useFeedStore'
import { ArticleCard } from './ArticleCard'
import { IconBolt, IconReset } from './icons'
import './FeedList.css'

function CardSkeleton() {
  return (
    <div className="fl-skel panel" aria-hidden="true">
      <div className="fl-skel-media" />
      <div className="fl-skel-body">
        <div className="fl-skel-line fl-skel-tag" />
        <div className="fl-skel-line fl-skel-title" />
        <div className="fl-skel-line" />
        <div className="fl-skel-line fl-skel-short" />
        <div className="fl-skel-line fl-skel-block" />
      </div>
    </div>
  )
}

export function FeedList() {
  const reduce = useReducedMotion()
  const feed = useFeedStore((s) => s.feed)
  const loading = useFeedStore((s) => s.loading)
  const usedFallback = useFeedStore((s) => s.usedFallback)
  const refresh = useFeedStore((s) => s.refresh)

  return (
    <section className="fl" aria-label="Your feed">
      <div className="fl-head between">
        <div className="row gap-2">
          <span className="eyebrow">Your feed</span>
          <span className="dot" aria-hidden="true" />
        </div>
        {!loading && feed.length > 0 && (
          <span className="meta num dimmer">{feed.length} stories</span>
        )}
      </div>

      {usedFallback && (
        <div className="fl-banner panel-soft row gap-2" role="status">
          <IconBolt width={15} height={15} className="fl-banner-icon" />
          <span className="meta">
            Showing cached and bundled stories — live sources were unavailable.
          </span>
        </div>
      )}

      {loading ? (
        <div className="fl-list">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : feed.length === 0 ? (
        <div className="fl-empty panel col">
          <h3 className="fl-empty-title">No fresh articles found yet.</h3>
          <p className="dim fl-empty-sub">Try refreshing or increasing exploration.</p>
          <button type="button" className="btn btn-primary" onClick={() => refresh()}>
            <IconReset width={15} height={15} />
            <span>Refresh</span>
          </button>
        </div>
      ) : (
        <motion.div
          className="fl-list"
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.05 } },
          }}
        >
          {feed.map((it) => (
            <motion.div
              key={it.article.id}
              variants={{
                hidden: { opacity: 0, y: 12 },
                show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
              }}
            >
              <ArticleCard item={it} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  )
}
