export type StandupState = {
  order: string[]
  index: number
  startedAt: number
  pausedAt: number | null
  budgetMs: number
}

export type StandupAction = {
  type: 'next' | 'prev' | 'first' | 'last' | 'togglePause'
  now: number
}

export function startStandup(ids: string[], now: number, budgetMs = 60000): StandupState {
  return { order: [...ids], index: 0, startedAt: now, pausedAt: null, budgetMs }
}

function goTo(state: StandupState, index: number, now: number): StandupState {
  const clamped = Math.max(0, Math.min(state.order.length - 1, index))
  if (clamped === state.index) return state
  return {
    ...state,
    index: clamped,
    startedAt: now,
    pausedAt: state.pausedAt === null ? null : now,
  }
}

export function standupReducer(state: StandupState, action: StandupAction): StandupState {
  switch (action.type) {
    case 'next':
      return goTo(state, state.index + 1, action.now)
    case 'prev':
      return goTo(state, state.index - 1, action.now)
    case 'first':
      return goTo(state, 0, action.now)
    case 'last':
      return goTo(state, state.order.length - 1, action.now)
    case 'togglePause':
      if (state.pausedAt === null) return { ...state, pausedAt: action.now }
      return {
        ...state,
        startedAt: state.startedAt + (action.now - state.pausedAt),
        pausedAt: null,
      }
  }
}

export function elapsedMs(state: StandupState, now: number): number {
  return Math.max(0, (state.pausedAt ?? now) - state.startedAt)
}

export function remainingMs(state: StandupState, now: number): number {
  return state.budgetMs - elapsedMs(state, now)
}

export function isOvertime(state: StandupState, now: number): boolean {
  return remainingMs(state, now) < 0
}

export function isLast(state: StandupState): boolean {
  return state.index >= state.order.length - 1
}

export function progress(state: StandupState): { current: number; total: number } {
  return { current: state.index + 1, total: state.order.length }
}

export function formatClock(ms: number): string {
  const secs = Math.floor(Math.abs(ms) / 1000)
  const text = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0')
  return ms < 0 ? '+' + text : text
}
