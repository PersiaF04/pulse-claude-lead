import { describe, expect, it } from 'vitest'
import { parseRoute } from './router'

describe('parseRoute', () => {
  it('maps / to board and /history to history', () => {
    expect(parseRoute('/')).toBe('board')
    expect(parseRoute('/history')).toBe('history')
  })
  it('tolerates a trailing slash', () => {
    expect(parseRoute('/history/')).toBe('history')
    expect(parseRoute('/')).toBe('board')
  })
  it('sends everything else to notfound', () => {
    for (const p of ['/nope', '/history/extra', '/History', '/boards', '']) {
      expect(parseRoute(p)).toBe('notfound')
    }
  })
})
