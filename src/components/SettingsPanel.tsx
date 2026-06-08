import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useFeedStore } from '../state/useFeedStore'
import { IconClose, IconReset, IconShield } from './icons'
import './SettingsPanel.css'

/** Accessible toggle switch (role=switch, keyboard-operable). */
function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`sp-switch${checked ? ' sp-switch-on' : ''}`}
      onClick={() => !disabled && onChange(!checked)}
    >
      <span className="sp-switch-knob" aria-hidden="true" />
    </button>
  )
}

/** Settings drawer (PRD §7 / Appendix A) — privacy, reset, accessibility prefs. */
export function SettingsPanel() {
  const reduce = useReducedMotion()
  const persistenceEnabled = useFeedStore((s) => s.persistenceEnabled)
  const storageOk = useFeedStore((s) => s.storageOk)
  const togglePersistence = useFeedStore((s) => s.togglePersistence)
  const reset = useFeedStore((s) => s.reset)
  const setSettingsOpen = useFeedStore((s) => s.setSettingsOpen)

  const [confirmReset, setConfirmReset] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('fs-reduced-motion'),
  )
  const [highContrast, setHighContrast] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('fs-high-contrast'),
  )

  const close = () => setSettingsOpen(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const togglePref = (cls: string, next: boolean) => {
    document.documentElement.classList.toggle(cls, next)
  }

  return (
    <div className="sp-root" role="dialog" aria-modal="true" aria-label="Settings">
      <motion.div
        className="scrim"
        onClick={close}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      />
      <motion.aside
        className="sp panel scroll"
        initial={reduce ? { x: 0 } : { x: '100%' }}
        animate={{ x: 0 }}
        exit={reduce ? { x: 0, opacity: 0 } : { x: '100%' }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="sp-head row between gap-2">
          <h2 className="sp-title">Settings</h2>
          <button type="button" className="icon-btn" aria-label="Close settings" onClick={close}>
            <IconClose width={16} height={16} />
          </button>
        </header>

        {/* Privacy & persistence */}
        <section className="sp-section">
          <div className="sp-section-head row gap-2">
            <IconShield className="sp-section-icon" width={15} height={15} aria-hidden="true" />
            <h3 className="sp-section-title">Privacy &amp; persistence</h3>
          </div>
          <div className="sp-row panel-soft row between gap-3">
            <div className="col grow">
              <span className="sp-row-label">Save my interest model on this device only</span>
              <span className="sp-row-sub dim">Nothing is ever sent to a server.</span>
              {!storageOk && (
                <span className="sp-row-warn">
                  Local storage is unavailable in this browser, so persistence can't be enabled.
                </span>
              )}
            </div>
            <Toggle
              checked={persistenceEnabled}
              onChange={() => togglePersistence()}
              disabled={!storageOk}
              label="Save my interest model on this device only"
            />
          </div>
        </section>

        {/* Accessibility */}
        <section className="sp-section">
          <div className="sp-section-head row gap-2">
            <h3 className="sp-section-title">Accessibility</h3>
          </div>
          <div className="sp-row panel-soft row between gap-3">
            <div className="col grow">
              <span className="sp-row-label">Reduced motion</span>
              <span className="sp-row-sub dim">Minimize animations and transitions.</span>
            </div>
            <Toggle
              checked={reducedMotion}
              onChange={(next) => {
                setReducedMotion(next)
                togglePref('fs-reduced-motion', next)
              }}
              label="Reduced motion"
            />
          </div>
          <div className="sp-row panel-soft row between gap-3">
            <div className="col grow">
              <span className="sp-row-label">High contrast</span>
              <span className="sp-row-sub dim">Increase contrast for readability.</span>
            </div>
            <Toggle
              checked={highContrast}
              onChange={(next) => {
                setHighContrast(next)
                togglePref('fs-high-contrast', next)
              }}
              label="High contrast"
            />
          </div>
        </section>

        {/* Reset */}
        <section className="sp-section">
          <div className="sp-section-head row gap-2">
            <IconReset className="sp-section-icon sp-icon-danger" width={15} height={15} aria-hidden="true" />
            <h3 className="sp-section-title">Reset</h3>
          </div>
          <div className="sp-row sp-row-danger col gap-3">
            <span className="sp-row-sub dim">
              This clears what FeedSense has learned on this device and starts fresh.
            </span>
            <AnimatePresence mode="wait" initial={false}>
              {confirmReset ? (
                <motion.div
                  key="confirm"
                  className="row gap-2"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <button
                    type="button"
                    className="btn sp-confirm-yes"
                    onClick={() => {
                      reset()
                      setConfirmReset(false)
                    }}
                  >
                    Yes, reset everything
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  key="trigger"
                  type="button"
                  className="btn sp-reset-btn row gap-2"
                  onClick={() => setConfirmReset(true)}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <IconReset width={15} height={15} aria-hidden="true" />
                  Reset FeedSense
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </section>
      </motion.aside>
    </div>
  )
}
