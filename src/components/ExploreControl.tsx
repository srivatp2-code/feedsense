import { useCallback, useRef, useState } from 'react'
import { explorationFor, useFeedStore } from '../state/useFeedStore'
import { IconChat, IconEye, IconSliders } from './icons'
import './ExploreControl.css'

// Arc geometry — a wide shallow arc spanning left (Familiar) to right (Surprise).
const W = 360
const H = 132
const CX = W / 2
const CY = 124
const R = 150
const START = Math.PI // 180deg (left)
const END = 0 // 0deg (right)

function pointOnArc(t: number): { x: number; y: number } {
  // t: 0..1 left->right; angle sweeps from PI down to 0 over the top
  const angle = START + (END - START) * t
  return { x: CX + Math.cos(angle) * R, y: CY - Math.sin(angle) * R }
}

const ARC_PATH = (() => {
  const a = pointOnArc(0)
  const b = pointOnArc(1)
  // large-arc-flag 0, sweep-flag 1 traces over the top
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${R} ${R} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`
})()

export function ExploreControl() {
  const epsilon = useFeedStore((s) => s.epsilon)
  const setEpsilon = useFeedStore((s) => s.setEpsilon)
  const [dragging, setDragging] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  const state = explorationFor(epsilon)
  const pct = Math.round(epsilon * 100)
  const knob = pointOnArc(epsilon)

  const fromPointer = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    // map client coords into the viewBox space
    const x = ((clientX - rect.left) / rect.width) * W
    const y = ((clientY - rect.top) / rect.height) * H
    const angle = Math.atan2(CY - y, x - CX) // 0 at right, PI at left
    // t from angle: angle PI -> t 0, angle 0 -> t 1
    let t = 1 - angle / Math.PI
    t = Math.max(0, Math.min(1, t))
    setEpsilon(t)
  }, [setEpsilon])

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    setDragging(true)
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    fromPointer(e.clientX, e.clientY)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return
    fromPointer(e.clientX, e.clientY)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    setDragging(false)
    ;(e.target as Element).releasePointerCapture?.(e.pointerId)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = epsilon + 0.01
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = epsilon - 0.01
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = 1
    if (next !== null) {
      e.preventDefault()
      setEpsilon(Math.max(0, Math.min(1, next)))
    }
  }

  return (
    <div className="ec panel">
      <div className="ec-main">
        <div className="ec-intro">
          <h2 className="ec-title">Explore your feed</h2>
          <p className="ec-sub dim">
            Control how familiar or surprising your recommendations are.
          </p>
        </div>

        <div className="ec-dial">
          <svg
            ref={svgRef}
            className={`ec-arc${dragging ? ' ec-dragging' : ''}`}
            viewBox={`0 0 ${W} ${H}`}
            role="slider"
            tabIndex={0}
            aria-label="Exploration level, from familiar to surprise"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={`${pct}% — ${state.label}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onKeyDown={onKeyDown}
          >
            <defs>
              <linearGradient id="ecTrack" x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8b5cf6" />
                <stop offset="1" stopColor="#38bdf8" />
              </linearGradient>
              <radialGradient id="ecKnob" cx="0.35" cy="0.3" r="0.8">
                <stop stopColor="#ffffff" />
                <stop offset="0.45" stopColor="#cbd5f5" />
                <stop offset="1" stopColor="#7c8bb0" />
              </radialGradient>
              <filter id="ecGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* track background */}
            <path d={ARC_PATH} className="ec-track-bg" />
            {/* gradient track */}
            <path d={ARC_PATH} className="ec-track" stroke="url(#ecTrack)" />

            {/* knob */}
            <g transform={`translate(${knob.x} ${knob.y})`} filter="url(#ecGlow)" className="ec-knob-g">
              <circle r="13" className="ec-knob-ring" />
              <circle r="9" fill="url(#ecKnob)" className="ec-knob" />
            </g>
          </svg>

          <div className="ec-ends between">
            <div className="ec-end">
              <span className="ec-end-label">Familiar</span>
              <span className="ec-end-sub dimmer">More of what you know</span>
            </div>
            <div className="ec-end ec-end-right">
              <span className="ec-end-label">Surprise</span>
              <span className="ec-end-sub dimmer">Open to new perspectives</span>
            </div>
          </div>

          <div className="ec-readout" title={state.helper}>
            <span className="chip ec-pill">
              <span className="num">Exploration: {pct}%</span>
              <span className="ec-pill-label">{state.label}</span>
            </span>
            <p className="ec-helper meta">{state.helper}</p>
          </div>
        </div>
      </div>

      <aside className="ec-control panel-soft">
        <h3 className="eyebrow ec-control-head">Your Control</h3>
        <ul className="ec-control-list">
          <li className="ec-control-row">
            <span className="ec-control-icon" aria-hidden="true"><IconSliders width={16} height={16} /></span>
            <span className="ec-control-text">
              <span className="ec-control-title">Adjust exploration</span>
              <span className="ec-control-sub dimmer">Anytime</span>
            </span>
          </li>
          <li className="ec-control-row">
            <span className="ec-control-icon" aria-hidden="true"><IconChat width={16} height={16} /></span>
            <span className="ec-control-text">
              <span className="ec-control-title">Tell us what you think</span>
              <span className="ec-control-sub dimmer">Shape your feed</span>
            </span>
          </li>
          <li className="ec-control-row">
            <span className="ec-control-icon" aria-hidden="true"><IconEye width={16} height={16} /></span>
            <span className="ec-control-text">
              <span className="ec-control-title">Inspect &amp; understand</span>
              <span className="ec-control-sub dimmer">See why, always</span>
            </span>
          </li>
        </ul>
      </aside>
    </div>
  )
}
