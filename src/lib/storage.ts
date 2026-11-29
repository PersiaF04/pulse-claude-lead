import type { CheckIn, CheckInStore, LoadResult } from './types'
import { toDayKey } from './dates'
interface Opts { storage?: Storage; seed: (today: Date) => CheckIn[]; key?: string; now?: () => Date }
const isStr = (v: unknown) => typeof v === 'string'
const isCheckIn = (v: unknown): v is CheckIn => {
  const c = v as Record<string, unknown> | null
  return !!c && typeof c === 'object' && [c.id, c.person, c.day, c.did, c.next, c.createdAt].every(isStr) &&
    (c.blocker === null || isStr(c.blocker)) && typeof c.mood === 'number' && Array.isArray(c.helpers) && c.helpers.every(isStr)
}
const newId = () => typeof globalThis.crypto?.randomUUID === 'function'
  ? globalThis.crypto.randomUUID()
  : `ci-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
export function createStore(opts: Opts): CheckInStore {
  const key = opts.key ?? 'pulse:v1'
  const now = opts.now ?? (() => new Date())
  const listeners = new Set<() => void>()
  const st = (): Storage => opts.storage ?? window.localStorage
  const notify = () => listeners.forEach((l) => l())
  const write = (checkIns: CheckIn[]) => st().setItem(key, JSON.stringify({ version: 1, checkIns }))
  const seedAndWrite = () => { const s = opts.seed(now()); write(s); return s }

  function load(): LoadResult {
    let raw: string | null
    try {
      raw = st().getItem(key)
      if (raw === null) return { ok: true, checkIns: seedAndWrite() }
    } catch {
      return { ok: false, error: 'unavailable' }
    }
    try {
      const d = JSON.parse(raw) as { version?: unknown; checkIns?: unknown }
      if (d?.version === 1 && Array.isArray(d.checkIns) && d.checkIns.every(isCheckIn)) return { ok: true, checkIns: d.checkIns }
    } catch { /* corrupt */ }
    return { ok: false, error: 'corrupt' }
  }
  const current = (): CheckIn[] => {
    const r = load()
    if (!r.ok) throw new Error(`storage ${r.error}`)
    return r.checkIns
  }
  return {
    load,
    add(input, at) {
      const when = at ?? now()
      const person = input.person.trim(), did = input.did.trim()
      if (!person || !did) throw new Error('person and did are required')
      const c: CheckIn = { id: newId(), person, did, next: input.next.trim(), blocker: input.blocker?.trim() || null,
        day: toDayKey(when), helpers: [], mood: input.mood, createdAt: when.toISOString() }
      write([...current(), c])
      notify()
      return c
    },
    markHelping(id, name) {
      const n = name.trim()
      if (!n) throw new Error('name is required')
      const all = current()
      const t = all.find((c) => c.id === id)
      if (!t) throw new Error(`unknown check-in: ${id}`)
      if (t.helpers.some((h) => h.toLowerCase() === n.toLowerCase())) return t
      const updated = { ...t, helpers: [...t.helpers, n] }
      write(all.map((c) => (c.id === id ? updated : c)))
      notify()
      return updated
    },
    reset() { const s = seedAndWrite(); notify(); return s },
    getMe() { try { return st().getItem('pulse:me') } catch { return null } },
    setMe(name) { st().setItem('pulse:me', name.trim()); notify() },
    subscribe(listener) {
      listeners.add(listener)
      const onStorage = (e: StorageEvent) => { if (e.key === key || e.key === null) listener() }
      window.addEventListener('storage', onStorage)
      return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage) }
    },
  }
}
