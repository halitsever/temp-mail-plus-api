/** The format has no arrays or nesting, so every server reads its own naming convention. */
export type ArrayStyle = 'repeat' | 'brackets' | 'index' | 'comma'
export type NestStyle = 'brackets' | 'dots'
export type Pair = [string, string]

const text = (v: unknown) => (v === null || v === undefined ? '' : String(v))
const child = (key: string, name: string | number, nest: NestStyle) => (nest === 'dots' ? `${key}.${name}` : `${key}[${name}]`)

export function toPairs(data: Record<string, unknown>, arrays: ArrayStyle, nest: NestStyle): Pair[] {
  const out: Pair[] = []
  const walk = (key: string, value: unknown) => {
    if (Array.isArray(value)) {
      if (arrays === 'comma' && value.every((v) => v === null || typeof v !== 'object')) {
        if (value.length) out.push([key, value.map(text).join(',')])
        return
      }
      value.forEach((v, i) => {
        // An object inside a list needs its position, or its fields could not be told apart
        const indexed = arrays === 'index' || (v !== null && typeof v === 'object')
        walk(indexed ? child(key, i, nest) : arrays === 'brackets' ? `${key}[]` : key, v)
      })
    } else if (value !== null && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) walk(child(key, k, nest), v)
    } else out.push([key, text(value)])
  }
  for (const [k, v] of Object.entries(data)) walk(k, v)
  return out
}

export const encode = (pairs: Pair[]) => new URLSearchParams(pairs).toString()

/** Accepts a body, a query string that starts with ?, or a whole URL. */
export function decode(input: string): Pair[] {
  let s = input.trim()
  if (/^https?:\/\/[^\s]*\?/i.test(s)) s = s.slice(s.indexOf('?') + 1).split('#')[0]
  return [...new URLSearchParams(s.replace(/^\?/, ''))]
}

/** Turns a[b]=1 and a[]=1 back into objects and lists. Values stay strings, because the format has no other type. */
export function toObject(pairs: Pair[]): unknown {
  type Node = Map<string, Node | string[]>
  const root: Node = new Map()
  for (const [key, value] of pairs) {
    const m = /^([^[\]]+)((?:\[[^[\]]*\])+)$/.exec(key)
    const path = m ? [m[1], ...[...m[2].matchAll(/\[([^[\]]*)\]/g)].map((x) => x[1])] : [key]
    // a[]=1&a[]=2 is a list by itself
    const list = path.length > 1 && path[path.length - 1] === ''
    if (list) path.pop()
    let node = root
    for (const part of path.slice(0, -1)) {
      let next = node.get(part)
      if (!(next instanceof Map)) node.set(part, (next = new Map()))
      node = next as Node
    }
    const last = path[path.length - 1]
    const seen = node.get(last)
    if (Array.isArray(seen)) seen.push(value)
    else {
      const values: string[] & { list?: boolean } = [value]
      values.list = list
      node.set(last, values)
    }
  }
  const plain = (n: Node | string[]): unknown => {
    if (Array.isArray(n)) return n.length > 1 || (n as { list?: boolean }).list ? [...n] : n[0]
    const keys = [...n.keys()]
    if (n !== root && keys.every((k, i) => k === String(i))) return keys.map((k) => plain(n.get(k)!))
    return Object.fromEntries(keys.map((k) => [k, plain(n.get(k)!)]))
  }
  return plain(root)
}

/** %2540 or %252B: the text went through an encoder twice. */
export const encodedTwice = (pairs: Pair[]) => pairs.some(([k, v]) => /%[0-9A-Fa-f]{2}/.test(k + v))

export type Lang = 'curl' | 'fetch' | 'axios' | 'Python' | 'PHP'
export const langs: Lang[] = ['curl', 'fetch', 'axios', 'Python', 'PHP']

export function snippet(lang: Lang, pairs: Pair[]): string {
  const url = 'https://example.com/endpoint'
  const body = encode(pairs)
  const q = (s: string) => JSON.stringify(s)
  const rows = pairs.map(([k, v]) => `  [${q(k)}, ${q(v)}],`).join('\n')
  switch (lang) {
    case 'curl':
      return `curl ${url} \\\n  -H 'Content-Type: application/x-www-form-urlencoded' \\\n  --data-raw '${body}'`
    case 'fetch':
      return `const body = new URLSearchParams([\n${rows}\n]);\n\nconst res = await fetch("${url}", { method: "POST", body });`
    case 'axios':
      return `import axios from "axios";\n\nconst body = new URLSearchParams([\n${rows}\n]);\n\nconst { data } = await axios.post("${url}", body);`
    case 'Python':
      return `import requests\n\nbody = [\n${pairs.map(([k, v]) => `    (${q(k)}, ${q(v)}),`).join('\n')}\n]\n\nres = requests.post("${url}", data=body)`
    case 'PHP':
      return `<?php\n$ch = curl_init('${url}');\ncurl_setopt_array($ch, [\n    CURLOPT_POST => true,\n    CURLOPT_POSTFIELDS => '${body}',\n    CURLOPT_RETURNTRANSFER => true,\n]);\n$response = curl_exec($ch);`
  }
}
