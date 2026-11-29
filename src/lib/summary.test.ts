import { describe, expect, it } from 'vitest'
import { summarize } from './summary'
import { TODAY, makeCheckIn, sampleCheckIns } from '../test/fixtures'
import { lastNDays } from './dates'

const days = lastNDays(TODAY, 7)

describe('summarize', () => {
  it('handles empty input', () => {
    expect(summarize([], TODAY)).toEqual({
      todayCount: 0,
      openBlockers: 0,
      helpedBlockers: 0,
      moodTrend: Array(7).fill(null),
      moodDelta: null,
    })
  })

  it('summarizes the sample fixtures', () => {
    const s = summarize(sampleCheckIns(), TODAY)
    expect(s.todayCount).toBe(4)
    expect(s.openBlockers).toBe(1)
    expect(s.helpedBlockers).toBe(1)
    expect(s.moodTrend).toHaveLength(7)
    expect(s.moodTrend[6]).toBe(3.5)
  })

  it('counts distinct people today', () => {
    const c = [makeCheckIn({ id: 'a' }), makeCheckIn({ id: 'b' }), makeCheckIn({ id: 'c', person: 'Sam' })]
    expect(summarize(c, TODAY).todayCount).toBe(2)
  })

  it('handles gaps: null days and delta against the previous non-null day', () => {
    const c = [
      makeCheckIn({ id: 'a', day: days[2], mood: 2 }),
      makeCheckIn({ id: 'b', day: days[2], person: 'Sam', mood: 3 }),
      makeCheckIn({ id: 'd', day: days[6], mood: 4 }),
    ]
    const s = summarize(c, TODAY)
    expect(s.moodTrend).toEqual([null, null, 2.5, null, null, null, 4])
    expect(s.moodDelta).toBe(1.5)
  })

  it('has null delta when today is empty or no earlier day exists', () => {
    expect(summarize([makeCheckIn({ day: days[3] })], TODAY).moodDelta).toBeNull()
    expect(summarize([makeCheckIn()], TODAY).moodDelta).toBeNull()
  })
})
