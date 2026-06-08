import type { ComponentType, SVGProps } from 'react'
import { IconBolt, IconShield, IconSliders, IconSparkle } from './icons'
import './Footer.css'

const COLUMNS: { Icon: ComponentType<SVGProps<SVGSVGElement>>; title: string; sub: string }[] = [
  {
    Icon: IconShield,
    title: 'Private by design',
    sub: 'Everything runs on your device. No tracking. No profiles in the cloud.',
  },
  {
    Icon: IconSliders,
    title: "You're in control",
    sub: 'Adjust exploration, refine interests, and shape your feed.',
  },
  {
    Icon: IconSparkle,
    title: 'Explainable',
    sub: 'Every recommendation comes with clear reasons.',
  },
  {
    Icon: IconBolt,
    title: 'Real-time & evolving',
    sub: 'Your model updates as you read, like, skip, and explore.',
  },
]

/** Bottom trust strip (PRD §4 footer / §11). */
export function Footer() {
  return (
    <footer className="ft">
      <div className="hairline ft-hairline" />
      <div className="ft-grid">
        {COLUMNS.map(({ Icon, title, sub }) => (
          <div className="ft-col" key={title}>
            <span className="ft-icon" aria-hidden="true">
              <Icon width={16} height={16} />
            </span>
            <div className="col ft-text">
              <span className="ft-title">{title}</span>
              <span className="ft-sub dim">{sub}</span>
            </div>
          </div>
        ))}
      </div>
    </footer>
  )
}
