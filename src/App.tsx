import { useState } from 'react'
import { CheckInsProvider, useCheckIns } from './state/CheckInsProvider'
import { useRoute } from './lib/router'
import { todaysBoard } from './lib/board'
import { AppHeader } from './components/layout/AppHeader'
import { PageShell } from './components/layout/PageShell'
import { SummaryStrip } from './components/summary/SummaryStrip'
import { BoardView } from './components/board/BoardView'
import { HistoryView } from './components/history/HistoryView'
import { AddCheckInDialog } from './components/checkin/AddCheckInDialog'
import { StandupMode } from './components/standup/StandupMode'
import { NotFound } from './components/states/NotFound'
import { StorageError } from './components/states/StorageError'

function Shell() {
  const { status, error, checkIns, reset } = useCheckIns()
  const { route, navigate } = useRoute()
  const [adding, setAdding] = useState(false)
  const [standup, setStandup] = useState(false)

  if (status === 'error') return <StorageError error={error ?? 'unavailable'} onReset={reset} />
  if (route === 'notfound') return <NotFound onHome={() => navigate('/')} />

  const canStandup = todaysBoard(checkIns, new Date()).length > 0
  const header = (
    <AppHeader onAdd={() => setAdding(true)} onStandup={() => setStandup(true)} canStandup={canStandup} />
  )
  return (
    <>
      <PageShell header={header}>
        {route === 'board' ? (
          <>
            <SummaryStrip />
            <BoardView onAdd={() => setAdding(true)} />
          </>
        ) : (
          <HistoryView />
        )}
      </PageShell>
      <AddCheckInDialog open={adding} onOpenChange={setAdding} />
      <StandupMode open={standup} onClose={() => setStandup(false)} />
    </>
  )
}

export default function App() {
  return (
    <CheckInsProvider>
      <Shell />
    </CheckInsProvider>
  )
}
