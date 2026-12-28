export type Note = { tone: 'bad' | 'warn' | 'ok'; title: string; text: string }

const ESCAPES: Record<string, string> = { n: '\n', r: '\r', t: '\t' }

function base64(value: string): string | null {
  const plain = value.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
  if (!plain || /[^A-Za-z0-9+/]/.test(plain) || plain.length % 4 === 1) return null
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(plain), (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}

function ago(seconds: number): string {
  const s = Math.abs(seconds)
  const [n, unit] = s < 90 ? [s, 'second'] : s < 5400 ? [s / 60, 'minute'] : s < 129600 ? [s / 3600, 'hour'] : [s / 86400, 'day']
  const rounded = Math.round(n)
  return `${rounded} ${unit}${rounded === 1 ? '' : 's'}`
}

function jwt(token: string, now: number): Note[] | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  let head: any
  let body: any
  try {
    head = JSON.parse(base64(parts[0]) ?? '')
    body = JSON.parse(base64(parts[1]) ?? '')
  } catch {
    return null
  }
  if (!head || !body || typeof head !== 'object' || typeof body !== 'object') return null
  const out: Note[] = []
  const time = (n: number) => new Date(n * 1000).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
  if (typeof body.exp === 'number') {
    if (body.exp > 1e11) out.push({ tone: 'warn', title: 'The expiry is in milliseconds', text: 'exp has to be in seconds. Fix the code that creates the token.' })
    else if (body.exp <= now) out.push({ tone: 'bad', title: `The token expired ${ago(now - body.exp)} ago`, text: `It was valid until ${time(body.exp)}. Get a new one, or use your refresh token.` })
    else out.push({ tone: 'ok', title: 'The token has not expired', text: `It is valid for another ${ago(body.exp - now)}, until ${time(body.exp)}.` })
  } else out.push({ tone: 'ok', title: 'The token has no expiry date', text: 'The server may still have withdrawn it.' })
  if (typeof body.nbf === 'number' && body.nbf > now) out.push({ tone: 'bad', title: 'The token is not valid yet', text: `It starts in ${ago(body.nbf - now)}. If that is a few seconds, the clocks of the two servers differ.` })
  const facts = [body.iss && `issued by ${body.iss}`, body.aud && `made for ${[body.aud].flat().join(', ')}`].filter(Boolean)
  if (facts.length) out.push({ tone: 'warn', title: 'Compare the issuer and the audience', text: `This token is ${facts.join(' and ')}. An API refuses a token that was made for another one.` })
  out.push({ tone: 'warn', title: 'The signature is not checked', text: 'Only the server can do that, with its key.' })
  return out
}

const PLACEHOLDER = /^(\$\{?\w+\}?|\{\{.*\}\}|<.*>|\[object \w+\]|undefined|null|None|(?:your|my)[-_ ]?(?:api[-_ ]?)?(?:key|token)(?:[-_ ]?here)?)$/i

function credentials(value: string, now: number): Note[] {
  const out: Note[] = []
  const trimmed = value.trim()
  const space = trimmed.search(/\s/)
  const scheme = space < 0 ? '' : trimmed.slice(0, space)
  let token = space < 0 ? trimmed : trimmed.slice(space).trim()
  if (!trimmed || /^(bearer|basic|token)$/i.test(trimmed)) return [{ tone: 'bad', title: 'The token is empty', text: 'The variable that should hold it is probably not set where the request runs.' }]
  if (!scheme) {
    if (PLACEHOLDER.test(token)) return [placeholder(token)]
    const read = jwt(token, now)
    out.push({ tone: 'bad', title: 'The word before the token is missing', text: 'Most tokens go in as "Authorization: Bearer <token>". Some APIs take the bare key, so check the documentation.' })
    return read ? [...out, ...read] : out
  }
  if (/^["'].*["']$/.test(token)) {
    out.push({ tone: 'bad', title: 'There are quotes around the token', text: 'They are sent as a part of it. Remove them.' })
    token = token.slice(1, -1)
  }
  if (/^(bearer|basic)\s/i.test(token)) {
    out.push({ tone: 'bad', title: `"${token.split(/\s/)[0]}" is there twice`, text: 'The variable already holds the word. Write it in one place only.' })
    token = token.replace(/^\S+\s+/, '')
  }
  if (PLACEHOLDER.test(token)) return [...out, placeholder(token)]
  if (/^basic$/i.test(scheme)) {
    const plain = base64(token)
    if (plain === null) out.push({ tone: 'bad', title: 'This is not Base64', text: 'Basic needs "user:password" in Base64. With curl, let -u do it: curl -u user:password.' })
    else if (/[\r\n]$/.test(plain)) out.push({ tone: 'bad', title: 'The password ends with a line break', text: 'echo adds one before base64 runs. Use printf %s "user:password" | base64, or curl -u.' })
    else if (!plain.includes(':')) out.push({ tone: 'bad', title: 'There is no colon in it', text: 'Basic needs "user:password". For an API key, the colon stays and the other side is empty.' })
    else out.push({ tone: 'ok', title: `The form is right, the user is "${plain.slice(0, plain.indexOf(':'))}"`, text: `The password has ${plain.length - plain.indexOf(':') - 1} characters. If it is correct, the account may be locked or may need an app password.` })
    return out
  }
  if (/\s/.test(token)) out.push({ tone: 'bad', title: 'There is a space inside the token', text: 'It was probably cut or joined while copying. Copy it again.' })
  const read = jwt(token, now)
  if (read) out.push(...read)
  else if (/^bearer$/i.test(scheme)) {
    const plain = base64(token)
    if (plain && /^[\x20-\x7e]+:[\x20-\x7e]*$/.test(plain)) out.push({ tone: 'bad', title: 'This looks like a user and password', text: 'The text belongs to "Basic", not to "Bearer".' })
    else if (/^eyJ/.test(token)) out.push({ tone: 'bad', title: 'The token is cut off or damaged', text: 'It starts like a JWT, but a JWT has three readable parts with a dot between them. Copy it again.' })
    else if (!out.length) out.push({ tone: 'warn', title: 'The form is right, the token says nothing else', text: 'Only the server knows whether it is still valid. Create a new one and try again.' })
  }
  return out
}

const placeholder = (token: string): Note => ({
  tone: 'bad',
  title: `The server gets the text "${token}" instead of a token`,
  text: /^\$/.test(token) ? 'In a shell, single quotes keep the variable name as it is. Use double quotes around the header.' : 'The variable is empty, or the example was copied without a real token.',
})

function challenge(value: string): Note[] {
  const out: Note[] = []
  const scheme = value.trim().split(/[\s,]/)[0]
  const get = (name: string) => value.match(new RegExp(`\\b${name}\\s*=\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|([^\\s,]+))`, 'i'))?.slice(1).find((x) => x !== undefined)
  const error = get('error')
  const detail = get('error_description')
  if (scheme) out.push({ tone: 'warn', title: `The server asks for ${scheme}`, text: get('realm') ? `The area is called "${get('realm')}".` : 'Send your credentials in this form.' })
  if (error) {
    const meaning: Record<string, string> = {
      invalid_token: 'The token is expired, withdrawn or damaged. Get a new one.',
      invalid_request: 'The request itself is wrong, for example because the token is sent in two places.',
      insufficient_scope: 'The token works but lacks a permission. Create one with more rights.',
    }
    out.push({ tone: 'bad', title: `The server says ${error}`, text: [detail && `"${detail}".`, meaning[error]].filter(Boolean).join(' ') || 'Look for this word in the documentation of the API.' })
  }
  return out
}

/** Takes a curl command, header lines or the bare value of an Authorization header. */
export function check(input: string, now = Date.now() / 1000): Note[] {
  const text = input.replace(/\\\r?\n/g, ' ')
  if (!text.trim()) return []
  const out: Note[] = []
  const curl = /(^|[\s;(])curl(\.exe)?\s/.test(text)
  const quoted = [...text.matchAll(/(\$?)(["'])\s*authorization\s*:\s*((?:\\.|(?!\2)[^\\])*)\2/gi)]
  const user = curl ? text.match(/\s(?:-u|--user)[\s=]+(?:"([^"]*)"|'([^']*)'|(\S+))/) : null
  let value: string | undefined
  if (quoted.length) {
    const [, dollar, quote, raw] = quoted[0]
    value = raw.replace(/\\(.)/g, (_, c) => (dollar ? (ESCAPES[c] ?? c) : c))
    if (quote === '"' && /\$\(?\{?\w/.test(value)) return [{ tone: 'warn', title: 'The token comes from a variable', text: 'The quotes are right. Print it with echo "$NAME" to see whether it is empty, or run curl with -v and paste the line that starts with "> Authorization".' }, ...answer(text)]
  } else value = text.match(/^[>\s*]*authorization\s*:(.*)$/im)?.[1]
  if (value === undefined && !curl && !/^[<>\s*]*[\w-]+:\s|^[<>\s]*HTTP\/|\n/i.test(text.trim())) value = text
  /** Loose text only counts when it can be a credential: one word, or a known scheme in front. */
  if (value === text && /\s/.test(text.trim()) && !/^\s*(bearer|basic|token|apikey|digest)\s/i.test(text)) value = undefined
  if (value !== undefined) out.push(...credentials(value, now))
  else if (user) {
    const given = user[1] ?? user[2] ?? user[3]
    out.push(given.includes(':') ? { tone: 'ok', title: 'curl sends this as Basic', text: 'The form is right. Check the user, the password and whether the API wants a Bearer token instead.' } : { tone: 'warn', title: 'There is no password', text: 'curl will ask for one. In a script nobody can answer.' })
  } else if (curl || /^[>\s]*(GET|POST|PUT|PATCH|DELETE|HEAD) \S+/m.test(text)) out.push({ tone: 'bad', title: 'The request has no Authorization header', text: 'Add it, or check whether the API reads its key from another header such as X-API-Key.' })
  if (curl && value !== undefined && /\s(-\w*L\w*|--location)\s/.test(text)) out.push({ tone: 'warn', title: 'The request follows redirects', text: 'curl drops the Authorization header when a redirect goes to another host or port. Use the final address.' })
  out.push(...answer(text))
  return out
}

function answer(text: string): Note[] {
  const out: Note[] = []
  const asked = text.match(/^[<\s*]*www-authenticate\s*:(.*)$/im)?.[1]
  if (asked) out.push(...challenge(asked))
  else if (/^[<\s*]*HTTP\/[\d.]+ 401/im.test(text)) out.push({ tone: 'warn', title: 'The answer has no WWW-Authenticate header', text: 'The standard requires it. Read the body of the answer for the reason.' })
  return out
}
