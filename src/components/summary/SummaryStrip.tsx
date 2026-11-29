import { useCheckIns } from '../../state/CheckInsProvider'
import { summarize } from '../../lib/summary'
import { Card, CardContent } from '../ui/card'
import { cn } from '../../lib/cn'
import { Sparkline } from './Sparkline'

function Tile({ label, value, sub, className }: { label: string; value: string; sub?: string; className?: string }) {
  return (
    <Card className={className}>
      <CardContent className="flex flex-col gap-1">
        <span className="text-sm text-ink-muted">{label}</span>
        <span className="font-display text-3xl font-semibold">{value}</span>
        {sub && <span className="text-sm text-ink-muted">{sub}</span>}
      </CardContent>
    </Card>
  )
}

export function SummaryStrip() {
  const { checkIns } = useCheckIns()
  const s = summarize(checkIns, new Date())
  const delta = s.moodDelta === null || s.moodDelta === 0 ? 'steady' : s.moodDelta > 0 ? 'up' : 'down'
  return (
    <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
      <Tile label="Check-ins today" value={String(s.todayCount)} />
      <Tile
        label="Open blockers"
        value={String(s.openBlockers)}
        sub={`${s.helpedBlockers} being helped`}
        className={cn(s.openBlockers > 0 && 'border-blocker bg-blocker-soft text-blocker-ink')}
      />
      <Card>
        <CardContent className="flex flex-col gap-1">
          <span className="text-sm text-ink-muted">Team mood</span>
          <Sparkline values={s.moodTrend} label="Team mood, last 7 days" />
          <span className="text-sm text-ink-muted">Mood is {delta} on the last day</span>
        </CardContent>
      </Card>
    </section>
  )
}
