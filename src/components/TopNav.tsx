import { useState } from 'react'
import { useFeedStore } from '../state/useFeedStore'
import type { NavId } from '../state/useFeedStore'
import { IconBell, IconLogo, IconSearch } from './icons'
import { PrivacyBadge } from './PrivacyBadge'
import './TopNav.css'

const NAV_ITEMS: { id: NavId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'profile', label: 'Profile' },
  { id: 'insights', label: 'Insights' },
  { id: 'settings', label: 'Settings' },
]

/** Sticky top bar: wordmark + tagline, primary nav, search, alerts, privacy badge. */
export function TopNav() {
  const activeNav = useFeedStore((s) => s.activeNav)
  const setNav = useFeedStore((s) => s.setNav)
  const [query, setQuery] = useState('')

  return (
    <header className="tn">
      <div className="tn-inner row between gap-4">
        <div className="tn-brand row gap-3">
          <span className="tn-logo" aria-hidden="true">
            <IconLogo width={26} height={26} />
          </span>
          <span className="tn-brand-text col">
            <span className="tn-wordmark">FeedSense</span>
            <span className="tn-tagline">Transparent recommendations. You're in control.</span>
          </span>
        </div>

        <nav className="tn-nav" aria-label="Primary">
          <ul className="tn-nav-list row gap-2">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`tn-link${active ? ' tn-link-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setNav(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="tn-right row gap-2">
          <label className="tn-search" aria-label="Search">
            <IconSearch className="tn-search-icon" width={16} height={16} aria-hidden="true" />
            <input
              className="tn-search-input"
              type="search"
              placeholder="Search…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button type="button" className="icon-btn tn-bell" aria-label="Notifications">
            <IconBell width={17} height={17} />
          </button>
          <div className="tn-badge">
            <PrivacyBadge compact />
          </div>
        </div>
      </div>
    </header>
  )
}
