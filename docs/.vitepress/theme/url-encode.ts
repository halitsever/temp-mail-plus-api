/** Encodes or decodes one value and shows what a server would read without encoding. */
export interface Encoded {
  component: string
  uri: string
  params: string
  /** What `q` holds on the server when the value goes into the address as it is. */
  raw: string
  twice: boolean
}

export function encodeValue(value: string): Encoded | null {
  try {
    return {
      component: encodeURIComponent(value),
      uri: encodeURI(value),
      params: new URLSearchParams({ q: value }).toString().slice(2),
      raw: new URL(`https://example.com/search?q=${value}`).searchParams.get('q') ?? '',
      twice: /%[0-9a-f]{2}/i.test(value),
    }
  } catch {
    return null
  }
}

export interface Decoded {
  value: string
  /** The value a form parser reads, where + is a space. */
  form: string
  again: boolean
}

export function decodeValue(value: string): Decoded | null {
  try {
    const plain = decodeURIComponent(value)
    return { value: plain, form: decodeURIComponent(value.replace(/\+/g, ' ')), again: /%[0-9a-f]{2}/i.test(plain) }
  } catch {
    return null
  }
}
