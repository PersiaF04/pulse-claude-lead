export type Mood = 1 | 2 | 3 | 4 | 5

export interface CheckIn {
  id: string
  person: string
  day: string // local YYYY-MM-DD
  did: string
  next: string
  blocker: string | null
  helpers: string[]
  mood: Mood
  createdAt: string // ISO
}

export type NewCheckIn = Pick<CheckIn, 'person' | 'did' | 'next' | 'blocker' | 'mood'>

export type LoadResult =
  | { ok: true; checkIns: CheckIn[] }
  | { ok: false; error: 'corrupt' | 'unavailable' }

export interface CheckInStore {
  load(): LoadResult
  add(input: NewCheckIn, now?: Date): CheckIn
  markHelping(id: string, name: string): CheckIn
  reset(): CheckIn[]
  getMe(): string | null
  setMe(name: string): void
  subscribe(listener: () => void): () => void
}
