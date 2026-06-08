import { useFeedStore } from '../state/useFeedStore'
import { axisColor } from '../lib/interestModel'
import { TOPIC_BY_NAME } from '../lib/topics'
import { InterestVectorMap } from './InterestVectorMap'
import './InterestVectorPanel.css'

const BASE_DIMS = 1248

export function InterestVectorPanel() {
  const vectorPoints = useFeedStore((s) => s.vectorPoints)
  const topTopics = useFeedStore((s) => s.topTopics)
  const model = useFeedStore((s) => s.model)
  const setProfileOpen = useFeedStore((s) => s.setProfileOpen)

  const dims = (BASE_DIMS + model.interactions).toLocaleString('en-US')

  return (
    <section className="ivp panel" aria-label="Live interest vector">
      <header className="ivp-head between">
        <h2 className="ivp-title">Live Interest Vector</h2>
        <span className="ivp-live row gap-2">
          <span className="dot" aria-hidden="true" />
          <span>Live</span>
        </span>
      </header>

      <div className="ivp-map">
        <InterestVectorMap points={vectorPoints} />
      </div>

      <p className="ivp-dims meta">
        <span className="num ivp-dims-num">{dims} dimensions</span>
        <span className="dimmer"> · Updating in real time</span>
      </p>

      <div className="hairline ivp-rule" />

      <div className="ivp-topics">
        <h3 className="eyebrow ivp-topics-head">Top Weighted Topics</h3>
        {topTopics.length === 0 ? (
          <p className="meta dim ivp-empty">Your interests will appear as you read.</p>
        ) : (
          <ul className="ivp-list">
            {topTopics.map((t) => {
              const def = TOPIC_BY_NAME[t.topic]
              const color = def ? axisColor(def.axis) : 'var(--purple)'
              return (
                <li className="ivp-row" key={t.topic}>
                  <span className="ivp-row-name">
                    <span className="ivp-swatch" style={{ background: color }} aria-hidden="true" />
                    {t.topic}
                  </span>
                  <span className="meter ivp-bar">
                    <span style={{ width: `${Math.round(t.weight * 100)}%` }} />
                  </span>
                  <span className="num ivp-row-val">{t.weight.toFixed(2)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <button
        type="button"
        className="btn btn-ghost ivp-viewall"
        onClick={() => setProfileOpen(true)}
      >
        View all topics
      </button>
    </section>
  )
}
