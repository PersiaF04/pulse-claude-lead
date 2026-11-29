import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createStore } from '../lib/storage'
import { seedCheckIns } from '../lib/seed'
import type { CheckIn, CheckInStore, NewCheckIn } from '../lib/types'

interface Snapshot { status: 'ready' | 'error'; error?: 'corrupt' | 'unavailable'; checkIns: CheckIn[]; me: string | null }
export interface CheckInsValue extends Snapshot {
  add(input: NewCheckIn): CheckIn
  markHelping(id: string, name: string): void
  setMe(name: string): void
  reset(): void
}
interface Core { store: CheckInStore; read(): Snapshot; invalidate(): void }

function makeCore(store: CheckInStore): Core {
  let snap: Snapshot | null = null
  return {
    store,
    invalidate() { snap = null },
    read() {
      if (!snap) {
        const r = store.load()
        const me = store.getMe()
        snap = r.ok ? { status: 'ready', checkIns: r.checkIns, me } : { status: 'error', error: r.error, checkIns: [], me }
      }
      return snap
    },
  }
}

const Ctx = createContext<Core | null>(null)

export function CheckInsProvider({ children, store }: { children: ReactNode; store?: CheckInStore }) {
  const [core] = useState(() => makeCore(store ?? createStore({ seed: seedCheckIns })))
  return <Ctx.Provider value={core}>{children}</Ctx.Provider>
}

export function useCheckIns(): CheckInsValue {
  const core = useContext(Ctx)
  if (!core) throw new Error('useCheckIns must be used inside <CheckInsProvider>')
  const { store } = core
  const subscribe = useMemo(() => (cb: () => void) => store.subscribe(() => { core.invalidate(); cb() }), [core, store])
  const snap = useSyncExternalStore(subscribe, core.read)
  const actions = useMemo(() => ({
    add(input: NewCheckIn) { const c = store.add(input); store.setMe(c.person); return c },
    markHelping(id: string, name: string) { store.markHelping(id, name); store.setMe(name) },
    setMe: (name: string) => store.setMe(name),
    reset() { store.reset() },
  }), [store])
  return { ...snap, ...actions }
}
