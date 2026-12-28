/** Finds the fields and messages in the body of a 422 answer. */
export interface Problem { field: string; message: string; hint: string }
export interface Reading { problems: Problem[]; from: string; state: 'empty' | 'text' | 'json' | 'cut' }

type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
const isObject = (v: Json | undefined): v is { [key: string]: Json } => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: Json | undefined): string => (typeof v === 'string' ? v : v === undefined || v === null ? '' : JSON.stringify(v))

/** GitHub sends codes, its docs explain them. */
const GITHUB: Record<string, string> = {
  missing: 'It is empty, or what it names does not exist.',
  missing_field: 'This field has to be there.',
  invalid: 'The format is wrong.',
  already_exists: 'Another item has this value already.',
  unprocessable: 'The value was not accepted.',
}

/** What to try, from the words of the message. The first rule that fits wins. */
const HINTS: [RegExp, string][] = [
  [/valid dictionary|extract fields from/i, 'The server did not get JSON. Send the header Content-Type: application/json.'],
  [/already|taken|unique|exists\b(?!.*not)/i, 'Use another value, or update the record that is there.'],
  [/does not exist|not found|selected .* invalid|must exist/i, 'Check the id or the option. It is not known to the server.'],
  [/required|missing|can't be blank|must not be (blank|null|empty)|has to be there/i, 'Send this field, spelled exactly like this.'],
  [/integer|number|numeric|float|decimal/i, 'Send a number, without quotes and without a comma.'],
  [/boolean/i, 'Send true or false without quotes.'],
  [/\b(date|datetime|time)\b/i, 'Send a date such as 2026-12-31, or 2026-12-31T09:00:00Z with a time.'],
  [/e-?mail/i, 'Send a full address with a name, an @ and a domain.'],
  [/\burl\b/i, 'Send the full address with https://.'],
  [/at least|too short|minimum|greater than/i, 'Send a longer or higher value.'],
  [/at most|too long|maximum|less than|greater/i, 'Send a shorter or lower value.'],
  [/string/i, 'Send text in quotes.'],
  [/\b(list|array)\b/i, 'Send a list in square brackets, even for one item.'],
]
const hintFor = (message: string) => HINTS.find(([rule]) => rule.test(message))?.[1] ?? ''

export function readBody(input: string): Reading {
  const raw = input.trim()
  if (!raw) return { problems: [], from: '', state: 'empty' }
  /** curl -i puts the headers in front, so start at the first brace that opens JSON. */
  const starts = [...raw.matchAll(/^[ \t]*[[{]/gm)].map((m) => m.index)
  let data: Json | undefined
  for (const at of starts) {
    try { data = JSON.parse(raw.slice(at)); break } catch { /* try the next one */ }
  }
  if (data === undefined) return { problems: [], from: '', state: starts.length ? 'cut' : 'text' }

  const problems: Problem[] = []
  const add = (field: string, message: string, hint = hintFor(message)) => { if (field || message) problems.push({ field, message, hint }) }
  let from = ''
  const root = isObject(data) ? data : {}
  const list = Array.isArray(data) ? data : Array.isArray(root.detail) ? root.detail : Array.isArray(root.errors) ? root.errors : null

  if (list) {
    for (const item of list) {
      if (!isObject(item)) { add('', text(item)); continue }
      if (Array.isArray(item.loc)) {
        from = 'FastAPI'
        const [where, ...path] = item.loc.map(text)
        const field = path.join('.') || where
        add(where !== 'body' && path.length ? `${field} (${where})` : field, text(item.msg))
      } else if (typeof item.code === 'string' && ('resource' in item || 'field' in item)) {
        from = 'GitHub'
        const message = text(item.message) || GITHUB[item.code] || item.code
        add(text(item.field) || text(item.resource), message)
      } else {
        const source = isObject(item.source) ? text(item.source.pointer) || text(item.source.parameter) : ''
        const field = text(item.field) || text(item.path) || text(item.param) || text(item.name) || source || text(item.pointer)
        add(field.replace(/^#?\/(data\/attributes\/)?/, ''), text(item.message) || text(item.detail) || text(item.msg) || text(item.title))
      }
    }
  } else {
    /** Laravel, Rails and Shopify send a list of messages for each field. */
    const fields = isObject(root.errors) ? root.errors : isObject(root.error) ? null : Object.values(root).length && Object.values(root).every((v) => Array.isArray(v)) ? root : null
    if (fields) {
      for (const [field, messages] of Object.entries(fields)) for (const m of Array.isArray(messages) ? messages : [messages]) add(field === 'base' ? '' : field, text(m))
    } else {
      const inner = isObject(root.error) ? text(root.error.message) : text(root.error)
      add('', text(root.detail) || (typeof root.errors === 'string' ? root.errors : '') || text(root.message) || inner || text(root.title))
    }
  }
  return { problems, from, state: 'json' }
}
