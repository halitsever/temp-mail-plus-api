/** The pattern of the HTML standard for input type=email. */
export const BROWSER = String.raw`/^[\w.!#$%&'*+/=?^\`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)*$/i`.replace('\\`', '`')
/** The same with + in place of the last *, so the domain needs a dot. */
export const DOT = BROWSER.replace(/\*\$\/i$/, '+$/i')
export const SHORT = String.raw`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`

/** Takes /pattern/flags or a bare pattern. The g and y flags would make test() remember its place. */
export function parsePattern(input: string): { source: string; flags: string } | null {
  const text = input.trim()
  const m = /^\/(.+)\/([a-z]*)$/s.exec(text)
  const source = m ? m[1] : text
  const flags = (m ? m[2] : '').replace(/[gy]/g, '')
  if (!source) return null
  try { new RegExp(source, flags) } catch { return null }
  return { source, flags }
}

/** Long inputs that nearly match. A pattern with nested repeats takes forever on one of them. */
export const PROBES = [`${'a'.repeat(40)}!`, `a@${'a'.repeat(40)}!`, `a@${'a.'.repeat(30)}!`, `${'a.'.repeat(30)}!`, `a@a.${'a'.repeat(40)}!`]

/** What is wrong with an address, seen by a person and not by a pattern. */
export function problem(address: string): string | null {
  const at = address.lastIndexOf('@')
  if (at < 0) return 'has no @'
  const local = address.slice(0, at)
  const domain = address.slice(at + 1)
  if (!local) return 'has nothing before the @'
  if (!domain) return 'has nothing after the @'
  if (/^".*"$/.test(local)) return 'has a part in quotes, which is legal but very rare'
  if (local.includes('@')) return 'has more than one @'
  if (/\s/.test(address)) return 'has a space'
  if (/[^\x00-\x7f]/.test(address)) return 'has a letter outside plain English, which some mail systems accept'
  if (/^\.|\.$|\.\./.test(local)) return 'has a dot at the edge or two dots in a row before the @'
  if (/^\.|\.$|\.\./.test(domain)) return 'has a dot at the edge or two dots in a row in the domain'
  if (/(^|\.)-|-(\.|$)/.test(domain)) return 'has a hyphen at the edge of a domain part'
  if (/[^a-z\d.-]/i.test(domain)) return 'has a sign in the domain that domains can\'t have'
  if (domain.split('.').some((p) => p.length > 63)) return 'has a domain part over 63 characters'
  if (!domain.includes('.')) return 'has no dot in the domain'
  return null
}

export function verdict(address: string, matches: boolean): { good: boolean; note: string } {
  const why = problem(address)
  if (matches) return why ? { good: false, note: `Passes, but ${why}` } : { good: true, note: 'Passes' }
  return why ? { good: true, note: `Refused: ${why}` } : { good: false, note: 'Refused, but it looks fine' }
}
