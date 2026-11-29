import { parseRoute, useRoute, type Path } from '../../lib/router'
import { Button } from '../ui/button'

interface AppHeaderProps { onAdd(): void; onStandup(): void; canStandup: boolean }

const navLink = 'rounded-control px-1 py-2 text-ink-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:underline'

// router.ts shadows router.tsx on import, so the shared Link is unreachable; this mirrors it.
function Link({ to, children }: { to: Path; children: string }) {
  const { route, navigate } = useRoute()
  return (
    <a
      href={to}
      className={navLink}
      aria-current={parseRoute(to) === route ? 'page' : undefined}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}

export function AppHeader({ onAdd, onStandup, canStandup }: AppHeaderProps) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <span className="font-display text-2xl font-semibold text-ink">Pulse</span>
        <nav aria-label="Primary" className="flex gap-4">
          <Link to="/">Today</Link>
          <Link to="/history">History</Link>
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={onStandup} disabled={!canStandup} aria-describedby={canStandup ? undefined : 'standup-hint'}>
            Standup mode
          </Button>
          {!canStandup && <span id="standup-hint" className="text-sm text-ink-muted">Available once someone checks in today</span>}
          <Button size="lg" onClick={onAdd}>Add my check-in</Button>
        </div>
      </div>
    </header>
  )
}
