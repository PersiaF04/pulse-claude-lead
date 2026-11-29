import type { CheckIn, Mood } from '../lib/types'
import { lastNDays, toDayKey } from '../lib/dates'

export const TODAY = new Date(2026, 10, 30, 9, 0)

export function makeCheckIn(overrides: Partial<CheckIn> = {}): CheckIn {
  return {
    id: 'c1',
    person: 'Alex',
    day: toDayKey(TODAY),
    did: 'Shipped the thing',
    next: 'Review PRs',
    blocker: null,
    helpers: [],
    mood: 4,
    createdAt: TODAY.toISOString(),
    ...overrides,
  }
}

export function sampleCheckIns(): CheckIn[] {
  const [today, ...earlier] = lastNDays(TODAY, 7).reverse()
  const t = (person: string, mood: Mood, extra: Partial<CheckIn> = {}) =>
    makeCheckIn({ id: `${today}-${person}`, person, mood, day: today, ...extra })
  const past = earlier.map((day, i) =>
    makeCheckIn({ id: `${day}-${i}`, day, person: ['Alex', 'Sam', 'Jo'][i % 3], mood: (2 + (i % 4)) as Mood }),
  )
  return [
    t('Alex', 4),
    t('Sam', 5),
    t('Jo', 2, { blocker: 'Waiting on API keys' }),
    t('Riya', 3, { blocker: 'Flaky CI', helpers: ['Sam'] }),
    ...past,
  ]
}

export function createMemoryStorage(): Storage {
  const m = new Map<string, string>()
  return {
    get length() {
      return m.size
    },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  }
}
