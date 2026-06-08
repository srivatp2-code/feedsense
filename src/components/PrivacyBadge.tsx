import { IconShield } from './icons'
import './PrivacyBadge.css'

/**
 * "On-Device · Private" pill (PRD §7.1). Green dot + shield, bold headline and a
 * reassurance subline. Compact variant hides the subline for tight bars/nav.
 */
export function PrivacyBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`badge-private pb${compact ? ' pb-compact' : ''}`}
      role="status"
      aria-label="On-device and private. All processing happens in your browser."
    >
      <span className="dot" aria-hidden="true" />
      <IconShield className="pb-shield" width={15} height={15} aria-hidden="true" />
      <span className="pb-text col">
        <span className="pb-title">On-Device · Private</span>
        {!compact && <span className="pb-sub">All processing happens in your browser.</span>}
      </span>
    </div>
  )
}
