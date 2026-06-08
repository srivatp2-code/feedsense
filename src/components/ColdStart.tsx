import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { TOPICS } from '../lib/topics'
import { useFeedStore } from '../state/useFeedStore'
import { IconShield } from './icons'
import './ColdStart.css'

export function ColdStart() {
  const reduce = useReducedMotion()
  const chooseTopics = useFeedStore((s) => s.chooseTopics)
  const skipColdStart = useFeedStore((s) => s.skipColdStart)
  const [selected, setSelected] = useState<string[]>([])
  const panelRef = useRef<HTMLDivElement>(null)

  const toggle = (topic: string) =>
    setSelected((cur) => (cur.includes(topic) ? cur.filter((t) => t !== topic) : [...cur, topic]))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skipColdStart()
    }
    document.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [skipColdStart])

  const canContinue = selected.length >= 1

  return (
    <AnimatePresence>
      <motion.div
        className="scrim cs-scrim"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          ref={panelRef}
          className="cs panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cs-title"
          tabIndex={-1}
          initial={reduce ? false : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 id="cs-title" className="cs-title">
            Teach <span className="gradient-text">FeedSense</span> what you care about
          </h1>
          <p className="cs-helper dim">
            Pick a few topics. Your feed learns on this device only.
          </p>

          <div className="cs-privacy badge-private">
            <IconShield width={16} height={16} className="cs-privacy-icon" />
            <span className="cs-privacy-text">
              All processing happens in your browser. No account.
            </span>
          </div>

          <div className="cs-grid" role="group" aria-label="Topics">
            {TOPICS.map((t) => {
              const on = selected.includes(t.topic)
              return (
                <button
                  type="button"
                  key={t.topic}
                  className={`chip chip-interactive cs-chip${on ? ' chip-selected' : ''}`}
                  aria-pressed={on}
                  onClick={() => toggle(t.topic)}
                >
                  {t.topic}
                </button>
              )
            })}
          </div>

          <div className="cs-actions row gap-3">
            <button
              type="button"
              className="btn btn-primary cs-build"
              disabled={!canContinue}
              onClick={() => chooseTopics(selected)}
            >
              Build my feed
              {canContinue && <span className="cs-count num">{selected.length}</span>}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => skipColdStart()}>
              Skip for now
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
