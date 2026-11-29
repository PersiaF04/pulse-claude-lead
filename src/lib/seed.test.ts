import { describe, expect, it } from 'vitest'
import { seedCheckIns } from './seed'

const today = new Date(2026, 10, 29)

describe('seedCheckIns', () => {
  const all = seedCheckIns(today)
  const todays = all.filter((c) => c.day === '2026-11-29')

  it('covers 7 distinct days ending today', () => {
    const days = new Set(all.map((c) => c.day))
    expect(days.size).toBe(7)
    expect(days.has('2026-11-23')).toBe(true)
    expect(days.has('2026-11-29')).toBe(true)
  })

  it('has 4 of 5 people checked in today with one open and one helped blocker', () => {
    expect(new Set(todays.map((c) => c.person)).size).toBe(4)
    const blocked = todays.filter((c) => c.blocker)
    expect(blocked).toHaveLength(2)
    expect(blocked.filter((c) => c.helpers.length === 0)).toHaveLength(1)
    expect(blocked.filter((c) => c.helpers.length > 0)).toHaveLength(1)
  })

  it('uses moods 1-5 and unique ids', () => {
    expect(all.every((c) => [1, 2, 3, 4, 5].includes(c.mood))).toBe(true)
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length)
  })

  it('is deterministic', () => {
    expect(seedCheckIns(today)).toEqual(all)
  })
})
