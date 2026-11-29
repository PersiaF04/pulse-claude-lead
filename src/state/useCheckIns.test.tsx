import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createStore } from '../lib/storage'
import { createMemoryStorage, sampleCheckIns, TODAY } from '../test/fixtures'
import { CheckInsProvider, useCheckIns } from './CheckInsProvider'

const setup = (storage = createMemoryStorage()) => {
  const store = createStore({ storage, seed: sampleCheckIns, now: () => TODAY })
  const wrapper = ({ children }: { children: ReactNode }) => <CheckInsProvider store={store}>{children}</CheckInsProvider>
  return renderHook(() => useCheckIns(), { wrapper })
}

describe('useCheckIns', () => {
  it('is seeded on first run', () => {
    const { result } = setup()
    expect(result.current.status).toBe('ready')
    expect(result.current.checkIns).toEqual(sampleCheckIns())
    expect(result.current.me).toBeNull()
  })
  it('add updates the list and remembers me; markHelping sets me', () => {
    const { result } = setup()
    const n = result.current.checkIns.length
    act(() => { result.current.add({ person: 'Zed', did: 'Did', next: 'Next', blocker: 'Stuck', mood: 4 }) })
    expect(result.current.checkIns).toHaveLength(n + 1)
    expect(result.current.me).toBe('Zed')
    const id = result.current.checkIns.at(-1)!.id
    act(() => { result.current.markHelping(id, 'Amy') })
    expect(result.current.checkIns.at(-1)!.helpers).toEqual(['Amy'])
    expect(result.current.me).toBe('Amy')
  })
  it('corrupt storage gives error status, reset recovers', () => {
    const storage = createMemoryStorage()
    storage.setItem('pulse:v1', '{nope')
    const { result } = setup(storage)
    expect(result.current).toMatchObject({ status: 'error', error: 'corrupt', checkIns: [] })
    act(() => { result.current.reset() })
    expect(result.current.status).toBe('ready')
    expect(result.current.checkIns).toEqual(sampleCheckIns())
  })
  it('throws outside the provider', () => {
    expect(() => renderHook(() => useCheckIns())).toThrow(/CheckInsProvider/)
  })
})
