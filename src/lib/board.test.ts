import { describe, expect, it } from 'vitest'
import { historyDays, isOpenBlocker, people, todaysBoard } from './board'
import { TODAY, makeCheckIn, sampleCheckIns } from '../test/fixtures'

describe('todaysBoard', () => {
  it('orders open blockers, then helped blockers, then the rest', () => {
    const board = todaysBoard(sampleCheckIns(), TODAY)
    expect(board.map((c) => c.person)).toEqual(['Jo', 'Riya', 'Alex', 'Sam'])
  })

  it('orders newest first within a group', () => {
    const a = makeCheckIn({ id: 'a', person: 'A', createdAt: '2026-11-30T08:00:00.000Z' })
    const b = makeCheckIn({ id: 'b', person: 'B', createdAt: '2026-11-30T09:00:00.000Z' })
    expect(todaysBoard([a, b], TODAY).map((c) => c.id)).toEqual(['b', 'a'])
  })

  it('keeps only the latest check-in per person today', () => {
    const old = makeCheckIn({ id: 'old', createdAt: '2026-11-30T07:00:00.000Z' })
    const recent = makeCheckIn({ id: 'new', createdAt: '2026-11-30T08:00:00.000Z' })
    const yesterday = makeCheckIn({ id: 'y', person: 'Zed', day: '2026-11-29' })
    expect(todaysBoard([old, recent, yesterday], TODAY).map((c) => c.id)).toEqual(['new'])
  })
})

describe('isOpenBlocker', () => {
  it('needs a blocker and no helpers', () => {
    expect(isOpenBlocker(makeCheckIn({ blocker: 'x' }))).toBe(true)
    expect(isOpenBlocker(makeCheckIn({ blocker: 'x', helpers: ['Sam'] }))).toBe(false)
    expect(isOpenBlocker(makeCheckIn())).toBe(false)
  })
})

describe('people', () => {
  it('returns sorted unique names', () => {
    expect(people(sampleCheckIns())).toEqual(['Alex', 'Jo', 'Riya', 'Sam'])
  })
})

describe('historyDays', () => {
  it('returns the last 7 days newest first', () => {
    const days = historyDays(sampleCheckIns(), TODAY)
    expect(days.length).toBeLessThanOrEqual(7)
    expect(days[0].day).toBe('2026-11-30')
    expect(days.map((d) => d.day)).toEqual([...days.map((d) => d.day)].sort().reverse())
  })

  it('filters by person and omits empty days', () => {
    const days = historyDays(sampleCheckIns(), TODAY, { person: 'Riya' })
    expect(days).toHaveLength(1)
    expect(days[0].checkIns.every((c) => c.person === 'Riya')).toBe(true)
  })

  it('ignores check-ins older than 7 days', () => {
    const old = makeCheckIn({ day: '2026-11-01' })
    expect(historyDays([old], TODAY)).toEqual([])
  })
})
