import { lastNDays } from './dates'
import type { CheckIn, Mood } from './types'

interface Person {
  name: string
  work: [string, string][] // [did, next], cycled by day
  moods: Mood[] // oldest day first, 7 entries
}

const PEOPLE: Person[] = [
  {
    name: 'Maya Okafor',
    moods: [3, 3, 2, 3, 4, 4, 4],
    work: [
      ['Finished the onboarding flow wireframes', 'Walk the design through with engineering'],
      ['Ran five user interviews on the new dashboard', 'Summarise the interview themes'],
      ['Updated the pricing page copy', 'Review the settings page mockups'],
    ],
  },
  {
    name: 'Daniel Reyes',
    moods: [4, 3, 2, 2, 3, 3, 2],
    work: [
      ['Fixed the pagination bug on the reports list', 'Add tests for the export endpoint'],
      ['Migrated the notifications queue to the new worker', 'Monitor the queue error rate'],
      ['Reviewed two pull requests and cleaned up the API client', 'Start the webhook retry work'],
    ],
  },
  {
    name: 'Priya Natarajan',
    moods: [2, 3, 4, 4, 5, 4, 5],
    work: [
      ['Wrote acceptance criteria for the invite flow', 'Groom the backlog with the team'],
      ['Prioritised the Q1 roadmap items with leadership', 'Draft the release notes'],
      ['Closed out the analytics requirements', 'Plan the next sprint'],
    ],
  },
  {
    name: 'Tom Lindqvist',
    moods: [3, 4, 4, 3, 2, 3, 3],
    work: [
      ['Set up staging deploys for the mobile web build', 'Document the deploy steps'],
      ['Upgraded the database to the latest minor version', 'Check slow query logs'],
      ['Rotated the expired CI credentials', 'Tidy up the old preview environments'],
    ],
  },
  {
    name: 'Aisha Bello',
    moods: [4, 4, 3, 4, 4, 5, 4],
    work: [
      ['Built the empty states for the activity feed', 'Polish the keyboard navigation'],
      ['Fixed contrast issues flagged in the accessibility audit', 'Test with a screen reader'],
      ['Implemented the new team settings form', 'Hook the form up to the API'],
    ],
  },
]

// Today's blockers, keyed by person name.
const TODAY_BLOCKERS: Record<string, { blocker: string; helpers: string[] }> = {
  'Daniel Reyes': {
    blocker: 'Staging database is out of disk space, so I cannot run the export tests',
    helpers: [],
  },
  'Aisha Bello': {
    blocker: 'Waiting on final icon assets from the brand team',
    helpers: ['Maya Okafor'],
  },
}
const ABSENT_TODAY = 'Tom Lindqvist'

export function seedCheckIns(today: Date): CheckIn[] {
  const days = lastNDays(today, 7)
  const out: CheckIn[] = []
  days.forEach((day, d) => {
    const isToday = d === days.length - 1
    PEOPLE.forEach((p, i) => {
      if (isToday && p.name === ABSENT_TODAY) return
      const [did, next] = p.work[(d + i) % p.work.length]
      const b = isToday ? TODAY_BLOCKERS[p.name] : undefined
      out.push({
        id: `seed-${day}-${p.name.split(' ')[0].toLowerCase()}`,
        person: p.name,
        day,
        did,
        next,
        blocker: b?.blocker ?? null,
        helpers: b?.helpers ?? [],
        mood: p.moods[d],
        createdAt: new Date(`${day}T${String(9 + i).padStart(2, '0')}:15:00`).toISOString(),
      })
    })
  })
  return out
}
