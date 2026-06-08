import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { IconBolt, IconClose, IconSliders } from './icons'
import { TopNav } from './TopNav'
import { Footer } from './Footer'
import './AppShell.css'

type Sheet = 'left' | 'right' | null

/**
 * Layout frame (PRD §3.3 / §9). Fixed gradient canvas, sticky TopNav, and a
 * responsive 3-zone grid: independent scroll columns on desktop, an overlay
 * drawer on tablet, and bottom sheets on mobile. Footer flows under the center.
 */
export function AppShell({
  left,
  center,
  right,
}: {
  left: ReactNode
  center: ReactNode
  right: ReactNode
}) {
  const reduce = useReducedMotion()
  const [railOpen, setRailOpen] = useState(true)
  const [tabletRight, setTabletRight] = useState(false)
  const [sheet, setSheet] = useState<Sheet>(null)

  // Esc closes any overlay/sheet
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTabletRight(false)
        setSheet(null)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="as">
      <div className="app-bg" aria-hidden="true" />
      <TopNav />

      <div className={`as-grid${railOpen ? '' : ' as-rail-collapsed'}`}>
        {/* left rail */}
        <aside className="as-left scroll" aria-label="Insights and controls">
          <button
            type="button"
            className="as-rail-toggle btn btn-ghost"
            aria-expanded={railOpen}
            onClick={() => setRailOpen((v) => !v)}
          >
            <IconSliders width={15} height={15} aria-hidden="true" />
            <span>{railOpen ? 'Hide rail' : 'Show'}</span>
          </button>
          {railOpen && <div className="as-left-content col gap-4">{left}</div>}
        </aside>

        {/* center feed (primary) + footer */}
        <main className="as-center scroll" aria-label="Your feed">
          <div className="as-center-inner col gap-4">{center}</div>
          <Footer />
        </main>

        {/* right column (desktop) */}
        <aside className="as-right scroll" aria-label="Explanations and profile">
          <div className="as-right-content col gap-4">{right}</div>
        </aside>
      </div>

      {/* tablet floating button -> right overlay drawer */}
      <button
        type="button"
        className="as-fab btn btn-primary"
        aria-haspopup="dialog"
        aria-expanded={tabletRight}
        onClick={() => setTabletRight(true)}
      >
        <IconBolt width={16} height={16} aria-hidden="true" />
        <span>Insights</span>
      </button>

      <AnimatePresence>
        {tabletRight && (
          <Overlay key="tablet-right" onClose={() => setTabletRight(false)} reduce={!!reduce} label="Insights">
            {right}
          </Overlay>
        )}
      </AnimatePresence>

      {/* mobile bottom control bar */}
      <div className="as-bottombar" role="toolbar" aria-label="Panels">
        <button type="button" className="btn grow" aria-haspopup="dialog" onClick={() => setSheet('left')}>
          <IconSliders width={15} height={15} aria-hidden="true" />
          <span>Insights</span>
        </button>
        <button type="button" className="btn grow" aria-haspopup="dialog" onClick={() => setSheet('right')}>
          <IconBolt width={15} height={15} aria-hidden="true" />
          <span>Why &amp; Profile</span>
        </button>
      </div>

      <AnimatePresence>
        {sheet && (
          <BottomSheet
            key="sheet"
            onClose={() => setSheet(null)}
            reduce={!!reduce}
            label={sheet === 'left' ? 'Insights' : 'Why and profile'}
          >
            {sheet === 'left' ? left : right}
          </BottomSheet>
        )}
      </AnimatePresence>
    </div>
  )
}

/* --------------------------------------------------- tablet overlay drawer */
function Overlay({
  children,
  onClose,
  reduce,
  label,
}: {
  children: ReactNode
  onClose: () => void
  reduce: boolean
  label: string
}) {
  return (
    <div className="as-overlay-root" role="dialog" aria-modal="true" aria-label={label}>
      <motion.div
        className="scrim"
        onClick={onClose}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      />
      <motion.aside
        className="as-overlay panel scroll"
        initial={reduce ? { x: 0 } : { x: '100%' }}
        animate={{ x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: '100%' }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="as-overlay-head row between">
          <span className="as-overlay-title">{label}</span>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <IconClose width={16} height={16} />
          </button>
        </div>
        <div className="col gap-4">{children}</div>
      </motion.aside>
    </div>
  )
}

/* ----------------------------------------------------------- mobile sheet */
function BottomSheet({
  children,
  onClose,
  reduce,
  label,
}: {
  children: ReactNode
  onClose: () => void
  reduce: boolean
  label: string
}) {
  return (
    <div className="as-sheet-root" role="dialog" aria-modal="true" aria-label={label}>
      <motion.div
        className="scrim"
        onClick={onClose}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      />
      <motion.section
        className="as-sheet panel scroll"
        initial={reduce ? { y: 0 } : { y: '100%' }}
        animate={{ y: 0 }}
        exit={reduce ? { opacity: 0 } : { y: '100%' }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        drag={reduce ? false : 'y'}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.5 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onClose()
        }}
      >
        <div className="as-sheet-grip" aria-hidden="true" />
        <div className="as-sheet-head row between">
          <span className="as-overlay-title">{label}</span>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <IconClose width={16} height={16} />
          </button>
        </div>
        <div className="col gap-4 as-sheet-body">{children}</div>
      </motion.section>
    </div>
  )
}
