const pad = (n: number) => String(n).padStart(2, '0')

export function toDayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function lastNDays(today: Date, n: number): string[] {
  return Array.from({ length: n }, (_, i) =>
    toDayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - (n - 1 - i))),
  )
}
