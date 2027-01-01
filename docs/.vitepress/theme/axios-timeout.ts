export type Where = 'node' | 'browser' | 'fetch'
export const WHERE: [Where, string][] = [
  ['node', 'Node.js'],
  ['browser', 'Browser'],
  ['fetch', 'axios with adapter: "fetch"'],
]

export interface Choice {
  where: Where
  method: 'get' | 'post'
  /** seconds for the timeout option */
  timeout: number
  /** seconds for the whole request, 0 for none; only Node's http adapter needs it */
  total: number
  tries: number
}

export interface Result {
  code: string
  /** what each kind of slow server does with these settings */
  cases: [string, string][]
  notes: string[]
}

const ok = (n: number, min: number) => Number.isFinite(n) && n >= min && n <= 3600
const sec = (n: number) => `${n} second${n === 1 ? '' : 's'}`

export function build(c: Choice): Result | null {
  if (!ok(c.timeout, 0.001) || !ok(c.total, 0)) return null
  const node = c.where === 'node'
  const total = node && c.total > 0 ? c.total : 0
  const tries = c.method === 'post' ? 1 : c.tries
  const ms = (n: number) => Math.round(n * 1000)

  const codes = c.where === 'fetch' ? ['ETIMEDOUT'] : ['ECONNABORTED', 'ETIMEDOUT']
  if (total) codes.push('ERR_CANCELED')

  const args = [
    '"/items"',
    ...(c.method === 'post' ? ['{ name: "test" }'] : []),
    ...(total ? [`{ signal: AbortSignal.timeout(${ms(total)}) }`] : []),
  ].join(', ')
  const again = tries > 1
  const name = c.method === 'post' ? 'createItem' : 'loadItems'

  const code = `import axios from "axios";

const api = axios.create({
  baseURL: "https://example.com/api",
  timeout: ${ms(c.timeout)}, // ${node ? 'longest silence' : 'whole request'}, in milliseconds${c.where === 'fetch' ? '\n  adapter: "fetch",' : ''}
});

function isTimeout(error) {
  if (!axios.isAxiosError(error) && !axios.isCancel(error)) return false;
  return ${JSON.stringify(codes).replace(/,/g, ', ')}.includes(error.code)${node ? '\n    || error.message === "stream has been aborted"' : ''};
}

async function ${name}(${again ? 'attempt = 1' : ''}) {
  try {
    const { data } = await api.${c.method}(${args});
    return data;
  } catch (error) {
    if (!isTimeout(error)) throw error;${again ? `\n    if (attempt < ${tries}) return ${name}(attempt + 1);` : ''}
    throw new Error("The server took too long", { cause: error });
  }
}`

  const t = sec(c.timeout)
  const first = total && total < c.timeout ? total : c.timeout
  const cases: [string, string][] = [
    ['Never answers', `Stops after ${sec(first)}`],
    ['Sends a little data all the time', node ? (total ? `Stops after ${sec(total)}` : 'Never stops') : `Stops after ${t}`],
  ]
  const notes: string[] = []
  if (again) notes.push(`With ${tries} tries the caller can wait up to ${sec(Math.round(first * tries * 1000) / 1000)} for a server that never answers${total ? `, and ${sec(Math.round(total * tries * 1000) / 1000)} for one that keeps sending a little` : ''}.`)
  if (c.method === 'post') notes.push('No retry here: the server may have saved the first POST before the time ran out, and a second one would create a duplicate.')
  return { code, cases, notes }
}
