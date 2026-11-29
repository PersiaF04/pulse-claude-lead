import { lastNDays, toDayKey } from './dates'
import type { CheckIn } from './types'

export interface Summary {
  todayCount: number
  openBlockers: number
  helpedBlockers: number
  moodTrend: Array<number | null>
  moodDelta: number | null
}

const round1 = (n: number) => Math.round(n * 10) / 10

export function summarize(checkIns: CheckIn[], today: Date): Summary {
  const todayKey = toDayKey(today)
  const todays = checkIns.filter((c) => c.day === todayKey)
  const blockers = todays.filter((c) => c.blocker)

  const moodTrend = lastNDays(today, 7).map((day) => {
    const moods = checkIns.filter((c) => c.day === day).map((c) => c.mood)
    return moods.length ? round1(moods.reduce((a, b) => a + b, 0) / moods.length) : null
  })

  const current = moodTrend[moodTrend.length - 1]
  const previous = moodTrend.slice(0, -1).reverse().find((v) => v !== null) ?? null
  const moodDelta = current !== null && previous !== null ? round1(current - previous) : null

  return {
    todayCount: new Set(todays.map((c) => c.person)).size,
    openBlockers: blockers.filter((c) => c.helpers.length === 0).length,
    helpedBlockers: blockers.filter((c) => c.helpers.length > 0).length,
    moodTrend,
    moodDelta,
  }
}
