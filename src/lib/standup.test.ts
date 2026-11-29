import { describe, expect, it } from 'vitest'
import {
  elapsedMs,
  formatClock,
  isLast,
  isOvertime,
  progress,
  remainingMs,
  standupReducer as reduce,
  startStandup,
} from './standup'

const s0 = startStandup(['a', 'b', 'c'], 1000)

describe('standup', () => {
  it('starts at the first person', () => {
    expect(progress(s0)).toEqual({ current: 1, total: 3 })
    expect(s0.budgetMs).toBe(60000)
    expect(elapsedMs(s0, 6000)).toBe(5000)
  })

  it('navigates, restarts the timer and clamps at the ends', () => {
    expect(reduce(s0, { type: 'prev', now: 2000 })).toBe(s0)
    const s1 = reduce(s0, { type: 'next', now: 5000 })
    expect(s1.index).toBe(1)
    expect(elapsedMs(s1, 7000)).toBe(2000)
    const last = reduce(s1, { type: 'last', now: 8000 })
    expect(isLast(last)).toBe(true)
    expect(reduce(last, { type: 'next', now: 9000 })).toBe(last)
    expect(reduce(last, { type: 'first', now: 9000 }).index).toBe(0)
    expect(reduce(last, { type: 'prev', now: 9000 }).index).toBe(1)
  })

  it('pause freezes elapsed time and resume continues', () => {
    const p = reduce(s0, { type: 'togglePause', now: 4000 })
    expect(elapsedMs(p, 99000)).toBe(3000)
    const r = reduce(p, { type: 'togglePause', now: 10000 })
    expect(r.pausedAt).toBeNull()
    expect(elapsedMs(r, 12000)).toBe(5000)
  })

  it('navigating while paused stays paused with a fresh timer', () => {
    const p = reduce(s0, { type: 'togglePause', now: 4000 })
    const n = reduce(p, { type: 'next', now: 6000 })
    expect(elapsedMs(n, 20000)).toBe(0)
  })

  it('detects overtime', () => {
    expect(remainingMs(s0, 31000)).toBe(30000)
    expect(isOvertime(s0, 61000)).toBe(false)
    expect(isOvertime(s0, 61001)).toBe(true)
    expect(remainingMs(s0, 66000)).toBe(-5000)
  })

  it('formats the clock', () => {
    expect(formatClock(60000)).toBe('1:00')
    expect(formatClock(5000)).toBe('0:05')
    expect(formatClock(-5000)).toBe('+0:05')
    expect(formatClock(-65000)).toBe('+1:05')
  })
})
