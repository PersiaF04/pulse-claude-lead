import type { CheckIn } from './types'
import { lastNDays, toDayKey } from './dates'

const newestFirst = (a: CheckIn, b: CheckIn) => b.createdAt.localeCompare(a.createdAt)

export function isOpenBlocker(c: CheckIn): boolean {
  return !!c.blocker && c.helpers.length === 0
}

function group(c: CheckIn): number {
  if (isOpenBlocker(c)) return 0
  return c.blocker ? 1 : 2
}

export function todaysBoard(checkIns: CheckIn[], today: Date): CheckIn[] {
  const day = toDayKey(today)
  const latest = new Map<string, CheckIn>()
  for (const c of checkIns) {
    if (c.day !== day) continue
    const prev = latest.get(c.person)
    if (!prev || newestFirst(c, prev) < 0) latest.set(c.person, c)
  }
  return [...latest.values()].sort((a, b) => group(a) - group(b) || newestFirst(a, b))
}

export function people(checkIns: CheckIn[]): string[] {
  return [...new Set(checkIns.map((c) => c.person))].sort((a, b) => a.localeCompare(b))
}

export function historyDays(
  checkIns: CheckIn[],
  today: Date,
  opts: { person?: string } = {},
): Array<{ day: string; checkIns: CheckIn[] }> {
  return lastNDays(today, 7)
    .reverse()
    .map((day) => ({
      day,
      checkIns: checkIns
        .filter((c) => c.day === day && (!opts.person || c.person === opts.person))
        .sort(newestFirst),
    }))
    .filter((d) => d.checkIns.length > 0)
}
