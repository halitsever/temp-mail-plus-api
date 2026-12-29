/** Which redirect code fits, and how four common servers send it. */
export type After = 'page' | 'form' | 'api'
export type Server = 'nginx' | 'apache' | 'php' | 'express'

export interface Pick { code: number; name: string; why: string; snippet: string }

const NAMES: Record<number, string> = { 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 307: 'Temporary Redirect', 308: 'Permanent Redirect' }

export function pickCode(forGood: boolean, after: After): number {
  if (after === 'form') return 303
  if (after === 'api') return forGood ? 308 : 307
  return forGood ? 301 : 302
}

const WHY: Record<number, string> = {
  301: 'Browsers may remember it, and Google shows the new address. Use it only if you are sure.',
  302: 'The old address stays the official one. Browsers ask again next time.',
  303: 'The browser opens the next page with GET. Reloading it doesn\'t send the form again.',
  307: 'Like 302, but a POST stays a POST and keeps its data.',
  308: 'Like 301, but a POST stays a POST and keeps its data.',
}

/** Only characters that belong in a path, so a pasted name can't break the snippet. */
const path = (text: string, fallback: string) => (/^(https?:\/)?\/[\w./~%?&=:@-]*$/.test(text.trim()) ? text.trim() : fallback)

export function pick(forGood: boolean, after: After, server: Server, from = '/old', to = '/new'): Pick {
  const code = pickCode(forGood, after)
  const a = path(from, '/old').replace(/^https?:\/\/[^/]*/, '') || '/', b = path(to, '/new')
  const snippet = {
    nginx: `location = ${a} {\n    return ${code} ${b};\n}`,
    apache: `Redirect ${code} "${a}" "${b}"`,
    php: `header('Location: ${b}', true, ${code});\nexit;`,
    express: `app.all('${a}', (req, res) => {\n  res.redirect(${code}, '${b}')\n})`,
  }[server]
  return { code, name: NAMES[code], why: WHY[code], snippet }
}
