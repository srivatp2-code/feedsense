import { useFeedStore } from '../state/useFeedStore'
import { IconShield } from './icons'
import './SessionMetrics.css'

/** Build a smooth SVG path from a stable synthetic series, trending toward `end`. */
function sparkPath(seed: number, end: number, w = 72, h = 22): string {
  const n = 12
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const wobble = Math.sin(i * 1.7 + seed) * 0.12 + Math.sin(i * 0.6 + seed * 2) * 0.07
    const v = Math.max(0.05, Math.min(0.95, 0.25 + (end - 0.25) * t + wobble))
    const x = t * w
    const y = h - v * h
    pts.push([x, y])
  }
  // smooth with quadratic midpoints
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const mx = (x0 + x1) / 2
    const my = (y0 + y1) / 2
    d += ` Q ${x0.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
  }
  const last = pts[pts.length - 1]
  d += ` T ${last[0].toFixed(1)} ${last[1].toFixed(1)}`
  return d
}

interface Metric {
  key: string
  label: string
  value: number
  trend: number
  seed: number
  color: string
}

export function SessionMetrics() {
  const m = useFeedStore((s) => s.sessionMetrics)

  const metrics: Metric[] = [
    { key: 'rt', label: 'Read-through rate', value: m.readThroughRate, trend: m.readThroughTrend, seed: 1.3, color: 'var(--purple)' },
    { key: 'dr', label: 'Discovery rate', value: m.discoveryRate, trend: m.discoveryTrend, seed: 4.1, color: 'var(--cyan)' },
    { key: 'ps', label: 'Profile stability', value: m.profileStability, trend: m.stabilityTrend, seed: 7.9, color: 'var(--green)' },
  ]

  return (
    <section className="sm panel" aria-label="Session metrics">
      <header className="sm-head between">
        <h2 className="sm-title">Session Metrics</h2>
        <span className="sm-live row gap-2">
          <span className="dot" aria-hidden="true" />
          <span>Live</span>
        </span>
      </header>

      <ul className="sm-list">
        {metrics.map((metric) => {
          const up = metric.trend >= 0
          return (
            <li className="sm-row" key={metric.key}>
              <div className="sm-row-main">
                <span className="sm-row-label meta">{metric.label}</span>
                <span className="sm-row-value num">{Math.round(metric.value * 100)}%</span>
              </div>
              <svg className="sm-spark" viewBox="0 0 72 22" width="72" height="22" aria-hidden="true">
                <path d={sparkPath(metric.seed, metric.value)} fill="none" stroke={metric.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={`sm-trend num${up ? ' sm-trend-up' : ' sm-trend-down'}`}>
                <span className="sm-arrow" aria-hidden="true">{up ? '▲' : '▼'}</span>
                {Math.abs(metric.trend)}%
              </span>
            </li>
          )
        })}
      </ul>

      <div className="sm-foot row gap-2">
        <IconShield width={15} height={15} className="sm-foot-icon" />
        <span className="meta">All signals remain on your device. You own your data.</span>
      </div>
    </section>
  )
}
