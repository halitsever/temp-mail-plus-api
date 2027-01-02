/** Reads rate limit headers and says how long to wait. Formats were read in the vendors' docs on 2 January 2027. */
export interface Verdict {
  state: 'wait' | 'full' | 'go' | 'stop' | 'none' | 'empty'
  seconds?: number
  until?: Date
  title: string
  why: string
}

const SAMPLE_TIME = () => new Date()

export const SAMPLES: { id: string, label: string, text: () => string }[] = [
  { id: 'github', label: 'GitHub', text: () => `HTTP/2 403\nx-ratelimit-limit: 60\nx-ratelimit-remaining: 0\nx-ratelimit-reset: ${Math.floor(SAMPLE_TIME().getTime() / 1000) + 1500}` },
  { id: 'openai', label: 'OpenAI', text: () => 'HTTP/2 429\nx-ratelimit-remaining-requests: 59\nx-ratelimit-remaining-tokens: 0\nx-ratelimit-reset-requests: 1s\nx-ratelimit-reset-tokens: 6m0s' },
  { id: 'plain', label: 'With Retry-After', text: () => 'HTTP/1.1 429 Too Many Requests\nx-ratelimit-remaining: 0\nx-ratelimit-reset: 3600\nRetry-After: 120' },
  { id: 'draft', label: 'RateLimit (new standard)', text: () => 'HTTP/2 429\nRateLimit-Policy: "default";q=100;w=60\nRateLimit: "default";r=0;t=30' },
]

/** Seconds from now, for every way a server writes the end of a limit. */
export function toSeconds(value: string, now: number): { seconds: number, kind: string } | null {
  const text = value.trim()
  if (/^\d+(\.\d+)?$/.test(text)) {
    const n = Number(text)
    if (n > 1e11) return { seconds: n / 1000 - now / 1000, kind: 'a clock time in milliseconds' }
    if (n > 1e9) return { seconds: n - now / 1000, kind: 'a clock time in seconds' }
    return { seconds: n, kind: 'a number of seconds' }
  }
  const parts = [...text.matchAll(/(\d+(?:\.\d+)?)(ms|h|m|s)/g)]
  if (parts.length && parts.map((p) => p[0]).join('') === text) {
    const unit: Record<string, number> = { h: 3600, m: 60, s: 1, ms: 0.001 }
    return { seconds: parts.reduce((sum, p) => sum + Number(p[1]) * unit[p[2]], 0), kind: 'a duration' }
  }
  if (/^\d{4}-\d\d-\d\dT|^[A-Z][a-z]{2}, \d/.test(text)) {
    const time = Date.parse(text)
    if (!Number.isNaN(time)) return { seconds: (time - now) / 1000, kind: 'a date' }
  }
  return null
}

export function duration(seconds: number): string {
  const s = Math.max(1, Math.ceil(seconds))
  const units: [number, string][] = [[Math.floor(s / 86400), 'day'], [Math.floor(s / 3600) % 24, 'hour'], [Math.floor(s / 60) % 60, 'minute'], [s % 60, 'second']]
  return units.filter(([n]) => n > 0).slice(0, 2).map(([n, name]) => `${n} ${name}${n === 1 ? '' : 's'}`).join(' ')
}

export function read(text: string, clock = Date.now()): Verdict {
  if (!text.trim()) return { state: 'empty', title: 'Paste the response headers.', why: 'You get them with curl -i, or in the browser under Network.' }
  const status = Number(text.match(/^\s*(?:HTTP\/[\d.]+\s+)?(\d{3})\b/m)?.[1] ?? 0)
  const headers = new Map<string, string>()
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*[<>]?\s*([\w-]+)\s*:\s*(.+?)\s*$/)
    if (m) headers.set(m[1].toLowerCase(), m[2])
  }
  // The server's own clock, when it sent one, so a wrong clock on this side does no harm.
  const sent = Date.parse(headers.get('date') ?? '')
  const now = Number.isNaN(sent) ? clock : sent

  const wait = (seconds: number, why: string): Verdict => {
    const until = new Date(now + seconds * 1000)
    if (seconds <= 0 || until.getTime() <= clock) return { state: 'go', title: 'The wait is over. You can send again.', why }
    return { state: 'wait', seconds, until, title: `Wait ${duration(seconds)}.`, why }
  }

  if (headers.get('x-should-retry') === 'false') return { state: 'stop', title: 'Don\'t send it again.', why: 'The server says so with x-should-retry: false. A retry would fail the same way.' }

  const ms = headers.get('retry-after-ms')
  if (ms && /^\d+(\.\d+)?$/.test(ms)) return wait(Number(ms) / 1000, 'From retry-after-ms, which counts in milliseconds.')
  const after = headers.get('retry-after')
  if (after) {
    const value = /^\d+(\.\d+)?$/.test(after) ? { seconds: Number(after), kind: 'a number of seconds' } : toSeconds(after, now)
    if (value) return wait(value.seconds, `From Retry-After, sent as ${value.kind}. It wins over every other header.`)
  }

  const limits: { name: string, left: number | null, seconds: number, kind: string }[] = []
  for (const [name, value] of headers) {
    if (name === 'ratelimit' || name === 'x-ratelimit') {
      for (const item of value.split(/,(?=\s*")/)) {
        const t = item.match(/;\s*t=(\d+)/), r = item.match(/;\s*r=(\d+)/)
        if (t) limits.push({ name: 'RateLimit', left: r ? Number(r[1]) : null, seconds: Number(t[1]), kind: 'a number of seconds (t)' })
      }
    } else if (/rate-?limit/.test(name) && /reset/.test(name)) {
      const parsed = toSeconds(value, now)
      if (!parsed) continue
      const left = headers.get(name.replace('reset-after', 'remaining').replace('reset', 'remaining'))
      limits.push({ name, left: left && /^\d+(\.\d+)?$/.test(left) ? Number(left) : null, ...parsed })
    }
  }
  const empty = limits.filter((l) => l.left === 0)
  const refused = status === 429 || status === 403 || status === 503
  if (!empty.length && !refused && limits.some((l) => l.left !== null)) {
    const least = limits.filter((l) => l.left !== null).sort((a, b) => a.left! - b.left!)[0]
    return { state: 'go', title: 'No need to wait.', why: `${least.name.replace(/reset(-after)?/, 'remaining')} says ${least.left} left.` }
  }
  const pool = (empty.length ? empty : limits).sort((a, b) => b.seconds - a.seconds)
  // OpenAI and Claude name the limit at the end or start of the header. Their value is when the whole limit is back, and OpenAI says not to plan a retry with it.
  if (pool.length && /^(anthropic-|x-ratelimit-reset-(?!after$))/.test(pool[0].name) && pool[0].seconds > 0) {
    return { state: 'full', seconds: pool[0].seconds, until: new Date(now + pool[0].seconds * 1000), title: `The whole limit is back in ${duration(pool[0].seconds)}.`, why: `From ${pool[0].name}. You can often send again sooner: follow Retry-After when it is there, otherwise wait 1 second, then 2, 4 and 8.` }
  }
  if (pool.length) return wait(pool[0].seconds, `From ${pool[0].name}, sent as ${pool[0].kind}.${empty.length ? ' That limit is used up.' : ''}`)

  return { state: 'none', title: 'The server doesn\'t say how long.', why: 'Wait 1 second, then 2, 4 and 8. Stop after a few tries, because the limit may also be a used-up quota or an unpaid bill.' }
}
