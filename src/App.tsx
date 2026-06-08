import { useEffect } from 'react'
import { useFeedStore } from './state/useFeedStore'
import { AppShell } from './components/AppShell'
import { InterestVectorPanel } from './components/InterestVectorPanel'
import { SessionMetrics } from './components/SessionMetrics'
import { ExploreControl } from './components/ExploreControl'
import { FeedList } from './components/FeedList'
import { WhyPanel } from './components/WhyPanel'
import { ProfilePanel } from './components/ProfilePanel'
import { ColdStart } from './components/ColdStart'
import { SettingsPanel } from './components/SettingsPanel'

export function App() {
  const init = useFeedStore((s) => s.init)
  const coldStart = useFeedStore((s) => s.coldStart)
  const settingsOpen = useFeedStore((s) => s.settingsOpen)
  const ready = useFeedStore((s) => s.ready)

  useEffect(() => {
    init()
  }, [init])

  return (
    <>
      <AppShell
        left={
          <>
            <InterestVectorPanel />
            <SessionMetrics />
          </>
        }
        center={
          <>
            <ExploreControl />
            <FeedList />
          </>
        }
        right={
          <>
            <WhyPanel />
            <ProfilePanel />
          </>
        }
      />
      {ready && coldStart && <ColdStart />}
      {settingsOpen && <SettingsPanel />}
    </>
  )
}
