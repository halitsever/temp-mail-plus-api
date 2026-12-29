/** Settings that raise the upload limit, for the servers people meet a 413 on. */
export type Place = 'nginx' | 'apache' | 'php' | 'express' | 'caddy' | 'iis' | 'cloudflare' | 'vercel' | 'lambda'
export interface Limit { usual: string; code?: string; notes: string[]; stop?: string }

export const PLACES: [Place, string][] = [
  ['nginx', 'nginx'],
  ['apache', 'Apache or .htaccess'],
  ['php', 'PHP'],
  ['express', 'Node.js with Express'],
  ['caddy', 'Caddy'],
  ['iis', 'IIS (Windows Server)'],
  ['cloudflare', 'Cloudflare'],
  ['vercel', 'Vercel Functions'],
  ['lambda', 'AWS Lambda'],
]

export function limit(place: Place, mb: number): Limit | null {
  if (!Number.isInteger(mb) || mb < 1 || mb > 10000) return null
  const bytes = mb * 1024 * 1024
  // A form adds a little around the file.
  const more = mb + Math.max(1, Math.ceil(mb / 10))
  switch (place) {
    case 'nginx':
      return { usual: '1 MB', code: `client_max_body_size ${more}m;`, notes: ['Put it in the http, server or location block.', 'Then run sudo nginx -t && sudo systemctl reload nginx.'] }
    case 'apache':
      return { usual: '1 GB, none before version 2.4.54', code: `LimitRequestBody ${more * 1024 * 1024}`, notes: ['The number is in bytes.', 'If you never set it, look at PHP and at the server in front.'] }
    case 'php':
      return { usual: '2 MB per file, 8 MB for the whole form', code: `upload_max_filesize = ${mb}M\npost_max_size = ${more}M`, notes: ['Put it in php.ini and restart PHP. phpinfo() shows which php.ini is used.', 'PHP itself sends no 413. See below.'] }
    case 'express':
      return { usual: '100 KB', code: `app.use(express.json({ limit: '${mb}mb' }))\napp.use(express.urlencoded({ extended: true, limit: '${mb}mb' }))`, notes: ['This is for JSON and simple forms. Files go through a package such as multer, which has its own limit.'] }
    case 'caddy':
      return { usual: 'None', code: `request_body {\n\tmax_size ${more}MB\n}`, notes: ['Caddy only sends a 413 if someone set this. Look for request_body in your Caddyfile.'] }
    case 'iis':
      return { usual: 'About 28.6 MB', code: `<system.webServer>\n  <security>\n    <requestFiltering>\n      <requestLimits maxAllowedContentLength="${bytes + (more - mb) * 1024 * 1024}" />\n    </requestFiltering>\n  </security>\n</system.webServer>`, notes: ['Put it in web.config. The number is in bytes.'] }
    case 'cloudflare':
      return { usual: '100 MB on Free and Pro, 200 MB on Business', notes: [], stop: mb < 100 ? `${mb} MB is under the limit of every plan. The 413 comes from your own server.` : `Only Enterprise can raise it. On the other plans, send the file in parts${mb < 200 ? ', move to Business' : ''} or upload it past Cloudflare, for example straight to storage.` }
    case 'vercel':
      return { usual: '4.5 MB', notes: [], stop: mb <= 4 ? `${mb} MB fits. Look at the limit in your own code.` : `${mb <= 20 ? 'A beta allows up to 20 MB for Node.js, Python and Bun. Without it, the' : 'The'} browser has to send the file straight to storage. Your function only makes the upload link.` }
    case 'lambda':
      return { usual: '6 MB, and 10 MB for API Gateway in front', notes: [], stop: mb <= 4 ? `${mb} MB should fit. Look at the limit in your own code.` : 'You can\'t raise it. Let the browser send the file straight to S3 with a presigned URL.' }
  }
}
