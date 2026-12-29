---
title: "Regex Special Characters: List, Escaper and Cheat Sheet"
titleTemplate: false
description: "The 14 regex special characters and what each one does. Type a text to get it escaped for JavaScript, Python, PHP, Java, C#, grep or sed, ready to copy."
headline: "Regex special characters, and how to escape them"
date: "2026-12-29"
keyword: "regex special characters"
faq: [{"q": "Which characters are special in regex?", "a": "These 14: \\ ^ $ . | ? * + ( ) [ ] { }. To find one of them as normal text, put a backslash in front."}, {"q": "How do I escape a dot in regex?", "a": "Write \\. with a backslash. A dot on its own matches any character, so 1.5 also finds 1x5."}, {"q": "Do I have to escape a slash?", "a": "Only where the slash marks the end of the pattern, as in /pattern/ in JavaScript, PHP and sed. In Python, Java and C# it is a normal character."}, {"q": "Do I have to escape a hyphen?", "a": "Not outside square brackets. Inside them, put it at the end or write \\-, because a-z means a range."}, {"q": "What does \\\\ mean in regex?", "a": "One backslash as normal text. In a normal string of Java or JavaScript you write four, because the string takes two of them away."}]
---

# Regex special characters, and how to escape them

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-29">29 December 2026</time></p>

<p class="lead">In a regular expression, 14 characters have a job of their own: <code>\ ^ $ . | ? * + ( ) [ ] { }</code>. To find one of them as normal text, put a backslash in front of it. Type your text here and it is done for you.</p>

<RegexEscape />

What you type stays in your browser.

## What each one does

| Character | Meaning |
| --- | --- |
| `.` | Any character except a line break |
| `^` and `$` | Start and end of the text |
| `*` | The thing before it, any number of times |
| `+` | The same, but at least once |
| `?` | The thing before it is optional |
| `{2,4}` | Two to four times |
| `(` `)` | A group |
| `[` `]` | One character out of a set |
| `\|` | Or |
| `\` | Makes the next character normal, or gives a letter a meaning |

Everything else, such as `@ # % & = : ; , < >`, is normal text. You don't need a backslash there.

## Letters that become special

With letters it is the other way round. The backslash switches the meaning on:

| Write | Finds |
| --- | --- |
| `\d` | A digit |
| `\w` | A letter, a digit or `_` |
| `\s` | A space, tab or line break |
| `\b` | The edge of a word |
| `\D` `\W` `\S` | The opposite of each |
| `\n` `\t` | A line break, a tab |

## Inside square brackets, the rules change

In `[.+*]`, all three are normal characters. Only four need care there:

- `\` always needs a backslash.
- `]` ends the set.
- `^` turns the set round, but only as the first character: `[^0-9]` is everything but digits.
- `-` makes a range. Put it last, as in `[a-z-]`, or write `\-`.

**In the HTML `pattern` attribute, there are more.** Browsers read it with the `v` flag of JavaScript, as [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/pattern) explains. We tried `[\w.-]+`, a normal set for user names. It works in JavaScript code, but with the `v` flag it fails with *Invalid character in character class*. Write `[\w.\-]+` there. A field with a broken pattern shows no error to the visitor and accepts everything, so the only hint is in the browser console.

## Too many backslashes can be wrong too

"When in doubt, escape it" is bad advice in two places:

- **JavaScript with the `u` or `v` flag** refuses a backslash that isn't needed. `/a\-b/u` and `/\_/u` stop with *Invalid escape*.
- **grep and sed without `-E`** work the other way round. There, `+` is normal and `\+` means "one or more":

| Command | Finds in `a+b` and `aab` |
| --- | --- |
| `grep 'a+b'` | `a+b` |
| `grep 'a\+b'` | `aab` |
| `grep -E 'a+b'` | `aab` |
| `grep -E 'a\+b'` | `a+b` |

If you only want to find a text with `grep`, use `grep -F 'a+b'`. Then nothing is special.

## Two backslashes in a string

A string in Java or JavaScript has its own use for the backslash. It takes one away before the regex sees anything:

```js
new RegExp("\\d+")  // the regex is \d+
new RegExp("\d+")   // the regex is d+, the letter d
```

That is a silent mistake, because both are valid. In Python, write the pattern as a raw string, `r"\d+"`. In C#, use `@"\d+"`. In JavaScript, take `/\d+/` where you can.

## When the text comes from a user

Never put a search word straight into a pattern. A single `(` stops your program with an error, and a nasty pattern can [freeze it](/blog/email-validation-javascript#when-an-email-regex-freezes-your-page). Every language has a function for this:

| Language | Function |
| --- | --- |
| JavaScript | [`RegExp.escape(text)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape) |
| Python | [`re.escape(text)`](https://docs.python.org/3/library/re.html#re.escape) |
| PHP | [`preg_quote($text, '/')`](https://www.php.net/preg_quote) |
| Java | [`Pattern.quote(text)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html) |
| C# | [`Regex.Escape(text)`](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex.escape) |
| Go | [`regexp.QuoteMeta(text)`](https://pkg.go.dev/regexp#QuoteMeta) |

Two details from our tests. PHP leaves the slash alone unless you name it as the second argument, and a pattern between slashes then breaks. `RegExp.escape` is there in Node.js 24, and its result looks odd: `a.b` becomes `\x61\.b`. That is right, it protects the first letter in case something stands before it.

For older JavaScript, one line does it:

```js
const escape = (text) => text.replace(/[\\^$.|?*+()[\]{}]/g, '\\$&')
```

## Remove special characters from a text

Often "special characters" means something else: everything that isn't a letter or a digit. Don't use `\w` for that in JavaScript, or accented letters are lost:

```js
'Café №5!'.replace(/[^\w\s]/g, '')            // "Caf 5"
'Café №5!'.replace(/[^\p{L}\p{N}\s]/gu, '')   // "Café 5"
```

In Python, `re.sub(r"[^\w\s]", "", text)` keeps the é, because `\w` knows all alphabets there.

## Only numbers

| Allowed | Pattern |
| --- | --- |
| Digits | `^\d+$` |
| A minus sign too | `^-?\d+$` |
| Decimals such as 3.50 | `^-?\d+(\.\d+)?$` |

In Python, use `re.fullmatch(r"[0-9]+", text)`. `\d` also accepts digits of other scripts, such as `٣`, and `$` lets a line break at the end through. PHP does that last one as well, so end the pattern with `\z` there.

## FAQ

### Which characters are special in regex?

These 14: \\ ^ $ . | ? \* + ( ) [ ] { }. To find one of them as normal text, put a backslash in front.

### How do I escape a dot in regex?

Write \\. with a backslash. A dot on its own matches any character, so 1.5 also finds 1x5.

### Do I have to escape a slash?

Only where the slash marks the end of the pattern, as in /pattern/ in JavaScript, PHP and sed. In Python, Java and C# it is a normal character.

### Do I have to escape a hyphen?

Not outside square brackets. Inside them, put it at the end or write \\-, because a-z means a range.

### What does \\\\ mean in regex?

One backslash as normal text. In a normal string of Java or JavaScript you write four, because the string takes two of them away.

## Related posts

- [Email regex for JavaScript, with a checker](/blog/email-validation-javascript)
- [What encodeURIComponent escapes, and the bug it prevents](/blog/encodeuricomponent)
- [422 error: find the wrong field](/blog/422-error)
- [All posts](/blog/)
