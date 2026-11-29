import { describe, expect, it, vi } from 'vitest'
import { createStore } from './storage'
import { createMemoryStorage, makeCheckIn, sampleCheckIns, TODAY } from '../test/fixtures'
const mk = (storage = createMemoryStorage(), seed = sampleCheckIns) => ({ storage, store: createStore({ storage, seed, now: () => TODAY }) })
const input = { person: ' Zed ', did: ' Did it ', next: ' Next ', blocker: '  ', mood: 3 as const }
const evt = (key: string) => window.dispatchEvent(new StorageEvent('storage', { key }))
describe('storage', () => {
  it('seeds first run, persists versioned payload, does not reseed', () => {
    const { store, storage } = mk()
    expect(store.load()).toEqual({ ok: true, checkIns: sampleCheckIns() })
    expect(JSON.parse(storage.getItem('pulse:v1')!).version).toBe(1)
    storage.setItem('pulse:v1', JSON.stringify({ version: 1, checkIns: [makeCheckIn()] }))
    expect(mk(storage).store.load()).toEqual({ ok: true, checkIns: [makeCheckIn()] })
  })
  it('reports corrupt for bad JSON and wrong shape', () => {
    for (const bad of ['{nope', '{"version":2,"checkIns":[]}', '{"version":1,"checkIns":[{}]}']) {
      const storage = createMemoryStorage()
      storage.setItem('pulse:v1', bad)
      expect(mk(storage).store.load()).toEqual({ ok: false, error: 'corrupt' })
    }
  })
  it('reports unavailable when storage throws', () => {
    const storage = createMemoryStorage()
    storage.getItem = () => { throw new Error('denied') }
    expect(mk(storage).store.load()).toEqual({ ok: false, error: 'unavailable' })
  })
  it('add trims, generates ids, sets day/createdAt, blank blocker is null', () => {
    const { store } = mk()
    const c = store.add(input)
    expect(c).toMatchObject({ person: 'Zed', did: 'Did it', next: 'Next', blocker: null, day: '2026-11-30', createdAt: TODAY.toISOString() })
    expect(store.add(input).id).not.toBe(c.id)
    expect(store.add({ ...input, blocker: ' CI ' }, new Date(2026, 0, 2, 12))).toMatchObject({ blocker: 'CI', day: '2026-01-02' })
    expect(JSON.stringify(store.load())).toContain(c.id)
  })
  it('add rejects empty person or did; id falls back without randomUUID', () => {
    const { store } = mk()
    expect(() => store.add({ ...input, person: '  ' })).toThrow()
    expect(() => store.add({ ...input, did: '' })).toThrow()
    vi.stubGlobal('crypto', {})
    try { expect(store.add(input).id).toMatch(/^ci-/) } finally { vi.unstubAllGlobals() }
  })
  it('markHelping trims, dedupes case-insensitively, validates', () => {
    const { store: s } = mk(undefined, () => [makeCheckIn({ id: 'c1' })])
    expect(s.markHelping('c1', '  Sam ').helpers).toEqual(['Sam'])
    expect(s.markHelping('c1', 'SAM').helpers).toEqual(['Sam'])
    expect(s.markHelping('c1', 'Jo').helpers).toEqual(['Sam', 'Jo'])
    expect(() => s.markHelping('nope', 'Sam')).toThrow()
    expect(() => s.markHelping('c1', ' ')).toThrow()
  })
  it('reset reseeds; getMe/setMe persist under pulse:me', () => {
    const { store, storage } = mk()
    store.add(input)
    expect(store.reset()).toEqual(sampleCheckIns())
    expect(store.getMe()).toBeNull()
    store.setMe('Alex')
    expect(storage.getItem('pulse:me')).toBe('Alex')
    expect(store.getMe()).toBe('Alex')
  })
  it('subscribe notifies on mutations and storage events, and unsubscribes', () => {
    const { store } = mk()
    const fn = vi.fn()
    const off = store.subscribe(fn)
    store.markHelping(store.add(input).id, 'Sam')
    store.reset()
    store.setMe('A')
    expect(fn).toHaveBeenCalledTimes(4)
    evt('pulse:v1')
    evt('other')
    expect(fn).toHaveBeenCalledTimes(5)
    off()
    store.setMe('B')
    evt('pulse:v1')
    expect(fn).toHaveBeenCalledTimes(5)
  })
})
