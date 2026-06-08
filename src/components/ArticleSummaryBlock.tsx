import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Article } from '../types'
import { coverageMeta } from '../lib/summaryEngine'
import { useFeedStore } from '../state/useFeedStore'
import { IconChevron, IconDoc, IconSparkle } from './icons'
import './ArticleSummaryBlock.css'

/**
 * Per-article Reader Summary (PRD §6) — THE headline feature. Lives inside the
 * card under the title/tags/meta. Collapsed: short preview + CTA. Expanded:
 * in-place narrative summary with coverage labeling and "why it matters".
 */
export function ArticleSummaryBlock({ article }: { article: Article }) {
  const reduce = useReducedMotion()
  const expanded = useFeedStore((s) => s.expandedSummaryIds.includes(article.id))
  const toggle = useFeedStore((s) => s.toggleSummary)

  const preview = article.summaryPreview ?? article.summary ?? ''
  const wordCount = article.summaryWordCount
  const cta = wordCount ? `Read summary · ${wordCount} words` : 'Read 200-word summary'

  const coverage = article.summaryCoverage ? coverageMeta(article.summaryCoverage) : null
  const hydrated = article.readerSummary !== undefined

  return (
    <div className={`asb${expanded ? ' asb-open' : ''}`}>
      <div className="asb-head row gap-2">
        <span className="asb-icon" aria-hidden="true">
          <IconDoc width={13} height={13} />
        </span>
        <span className="asb-label eyebrow">Article Summary</span>
        {coverage && (
          <span className={`chip asb-cov asb-cov-${coverage.tone}`} title={coverage.label}>
            {coverage.label}
          </span>
        )}
      </div>

      {!expanded && preview && <p className="asb-preview dim">{preview}</p>}

      <div className="asb-cta-row row gap-2">
        <button
          type="button"
          className="asb-cta"
          aria-expanded={expanded}
          aria-controls={`asb-body-${article.id}`}
          onClick={() => toggle(article.id)}
        >
          <span>{expanded ? 'Hide summary' : cta}</span>
          <IconChevron className={`asb-chev${expanded ? ' asb-chev-up' : ''}`} width={15} height={15} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={`asb-body-${article.id}`}
            className="asb-body"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="asb-panel panel-soft">
              {!hydrated ? (
                <div className="asb-skel" aria-hidden="true">
                  <span className="asb-skel-line" />
                  <span className="asb-skel-line" />
                  <span className="asb-skel-line asb-skel-short" />
                </div>
              ) : (
                <>
                  <p className="asb-text">{article.readerSummary}</p>
                  {article.summaryWhyItMatters && (
                    <p className="asb-why row gap-2">
                      <IconSparkle className="asb-why-icon" width={15} height={15} />
                      <span>
                        <span className="asb-why-label">Why it matters</span> {article.summaryWhyItMatters}
                      </span>
                    </p>
                  )}
                  <div className="asb-foot row gap-3 meta">
                    {coverage && (
                      <span className={`asb-foot-cov asb-cov-${coverage.tone}`}>{coverage.label}</span>
                    )}
                    {wordCount !== undefined && (
                      <span className="num dimmer">{wordCount} words</span>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
