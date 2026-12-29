/** Escapes a text so that a regular expression finds exactly this text. */
export type Place = 'js' | 'jsnew' | 'python' | 'php' | 'java' | 'csharp' | 'grep' | 'egrep' | 'sed'

export const MEANING: Record<string, string> = {
  '\\': 'starts an escape',
  '^': 'start of the text',
  $: 'end of the text',
  '.': 'any character',
  '|': 'or',
  '?': 'zero or one time',
  '*': 'any number of times',
  '+': 'one or more times',
  '(': 'starts a group',
  ')': 'ends a group',
  '[': 'starts a set of characters',
  ']': 'ends a set',
  '{': 'starts a count, as in {3}',
  '}': 'ends a count',
}

const full = (text: string) => text.replace(/[\\^$.|?*+()[\]{}]/g, '\\$&')
/** Plain grep and sed: here a backslash would switch + ? | ( ) { } on. */
const basic = (text: string) => text.replace(/[\\^$.*[]/g, '\\$&')
const shell = (text: string) => `'${text.replace(/'/g, "'\\''")}'`
const inString = (text: string) => text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t')

export function escapeFor(text: string, place: Place): { pattern: string; code: string } {
  switch (place) {
    case 'js': {
      const pattern = full(text).replace(/\//g, '\\/').replace(/\n/g, '\\n').replace(/\t/g, '\\t')
      return { pattern, code: `/${pattern}/.test(text)` }
    }
    case 'jsnew': {
      const pattern = full(text)
      return { pattern: inString(pattern), code: `new RegExp("${inString(pattern)}").test(text)` }
    }
    case 'python': {
      const pattern = full(text).replace(/\n/g, '\\n').replace(/\t/g, '\\t')
      const quote = !pattern.includes('"') ? '"' : !pattern.includes("'") ? "'" : ''
      return { pattern, code: quote ? `re.search(r${quote}${pattern}${quote}, text)` : `re.search("${inString(full(text))}", text)` }
    }
    case 'php': {
      const pattern = full(text).replace(/\//g, '\\/').replace(/\n/g, '\\n')
      return { pattern, code: `preg_match('/${pattern.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}/', $text)` }
    }
    case 'java':
      return { pattern: inString(full(text)), code: `Pattern.compile("${inString(full(text))}").matcher(text).find()` }
    case 'csharp':
      return { pattern: full(text), code: `Regex.IsMatch(text, @"${full(text).replace(/"/g, '""')}")` }
    case 'grep':
      return { pattern: basic(text), code: `grep -e ${shell(basic(text))} file.txt` }
    case 'egrep':
      return { pattern: full(text).replace(/\\\]/g, ']').replace(/\\\}/g, '}'), code: `grep -E -e ${shell(full(text).replace(/\\\]/g, ']').replace(/\\\}/g, '}'))} file.txt` }
    default: {
      const pattern = basic(text).replace(/\//g, '\\/')
      return { pattern, code: `sed ${shell(`s/${pattern}/new/g`)} file.txt` }
    }
  }
}

export const specials = (text: string, place: Place) => {
  const list = place === 'grep' || place === 'sed' ? '\\^$.*[' : Object.keys(MEANING).join('')
  return [...new Set(text)].filter((c) => list.includes(c))
}
