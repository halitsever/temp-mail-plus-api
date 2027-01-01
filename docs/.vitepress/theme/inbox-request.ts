const HOST = 'privatix-temp-mail-v1.p.rapidapi.com'

const SHIFTS = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
const SINES = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0)

/** MD5 after RFC 1321. Browsers leave it out of Web Crypto, and temp-mail.org looks inboxes up by it. */
export function md5(text: string): string {
  const input = new TextEncoder().encode(text)
  const bytes = new Uint8Array((((input.length + 8) >> 6) + 1) * 64)
  bytes.set(input)
  bytes[input.length] = 0x80
  const view = new DataView(bytes.buffer)
  view.setUint32(bytes.length - 8, input.length * 8, true)
  const state = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476]

  for (let block = 0; block < bytes.length; block += 64) {
    let [a, b, c, d] = state
    for (let i = 0; i < 64; i++) {
      const round = i >> 4
      const mix = [(b & c) | (~b & d), (d & b) | (~d & c), b ^ c ^ d, c ^ (b | ~d)][round]
      const word = [i, 5 * i + 1, 3 * i + 5, 7 * i][round] % 16
      const sum = (a + mix + SINES[i] + view.getInt32(block + word * 4, true)) | 0
      const shift = SHIFTS[round * 4 + (i % 4)]
      ;[a, d, c, b] = [d, c, b, (b + ((sum << shift) | (sum >>> (32 - shift)))) | 0]
    }
    ;[a, b, c, d].forEach((value, i) => (state[i] = (state[i] + value) | 0))
  }
  const out = new DataView(new ArrayBuffer(16))
  state.forEach((value, i) => out.setInt32(i * 4, value, true))
  return Array.from(new Uint8Array(out.buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export const isAddress = (text: string) => /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(text)

export const LANGUAGES = { curl: 'curl', node: 'Node.js', python: 'Python' } as const
export type Language = keyof typeof LANGUAGES

export function request(address: string, language: Language): string {
  if (language === 'curl')
    return `curl "https://${HOST}/request/mail/id/${md5(address)}/" \\
  -H "X-RapidAPI-Host: ${HOST}" \\
  -H "X-RapidAPI-Key: $RAPIDAPI_KEY"`
  if (language === 'node')
    return `import { createHash } from "node:crypto";

const host = "${HOST}";
const hash = createHash("md5").update("${address}").digest("hex");

const response = await fetch(\`https://\${host}/request/mail/id/\${hash}/\`, {
  headers: { "X-RapidAPI-Host": host, "X-RapidAPI-Key": process.env.RAPIDAPI_KEY },
});
const mails = await response.json();

// A list when there is mail, an object with an error text when there is none.
console.log(Array.isArray(mails) ? mails : mails.error ?? mails.message);`
  return `import hashlib, json, os, urllib.error, urllib.request

host = "${HOST}"
digest = hashlib.md5("${address}".encode()).hexdigest()
request = urllib.request.Request(
    f"https://{host}/request/mail/id/{digest}/",
    headers={"X-RapidAPI-Host": host, "X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"]},
)
try:
    mails = json.load(urllib.request.urlopen(request, timeout=10))
except urllib.error.HTTPError as error:
    mails = json.load(error)

# A list when there is mail, a dict with an error text when there is none.
print(mails if isinstance(mails, list) else mails.get("error") or mails.get("message"))`
}
