const W = 120
const H = 32
const PAD = 3

function describe(values: Array<number | null>): string {
  const v = values.filter((x): x is number => x !== null)
  if (v.length === 0) return 'No mood data yet'
  if (v.length === 1) return `Team mood ${v[0]} out of 5, one day of data`
  const first = v[0]
  const last = v[v.length - 1]
  const dir = last > first ? 'trending up' : last < first ? 'trending down' : 'steady'
  return `Team mood ${dir}, from ${first} to ${last} out of 5 over ${values.length} days`
}

export function Sparkline({ values, label }: { values: Array<number | null>; label: string }) {
  const step = values.length > 1 ? (W - PAD * 2) / (values.length - 1) : 0
  const pts = values.map((v, i) =>
    v === null ? null : ([PAD + i * step, PAD + (H - PAD * 2) * (1 - (v - 1) / 4)] as const),
  )
  let d = ''
  let prevNull = true
  for (const p of pts) {
    if (!p) { prevNull = true; continue }
    d += `${prevNull ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)} `
    prevNull = false
  }
  const last = pts[pts.length - 1]
  return (
    <svg role="img" aria-label={`${label}: ${describe(values)}`} viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="text-accent">
      {d && <path d={d.trim()} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
      {last && <circle cx={last[0]} cy={last[1]} r={3} fill="currentColor" />}
    </svg>
  )
}
