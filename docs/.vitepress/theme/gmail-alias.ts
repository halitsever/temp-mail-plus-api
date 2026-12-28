/** What Gmail does with an address: which inbox gets the mail, and how a tagged version looks. */
export interface Address { inbox: string; tag: string; dots: boolean; gmail: boolean }

export function readAddress(text: string): Address | null {
  const m = /^([a-z0-9._%'-]+)(\+[^@\s]*)?@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/i.exec(text.trim())
  if (!m) return null
  const domain = m[3].toLowerCase()
  const gmail = domain === 'gmail.com' || domain === 'googlemail.com'
  const user = m[1].toLowerCase()
  /** Dots only disappear at gmail.com. In a company or school address they count. */
  const plain = gmail ? user.replace(/\./g, '') : user
  if (!plain) return null
  return { inbox: `${plain}@${gmail ? 'gmail.com' : domain}`, tag: (m[2] ?? '').slice(1), dots: plain !== user, gmail }
}

export const cleanTag = (word: string) => word.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '')

/** Keeps the dots the visitor typed, because that is how they know their own address. */
export function withTag(text: string, word: string): string {
  const [user, domain] = text.trim().split('@')
  const tag = cleanTag(word)
  return `${user.split('+')[0]}${tag ? `+${tag}` : ''}@${domain}`
}
