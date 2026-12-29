---
title: "HTTP 302 Found: Status Code, and 301 vs 302 Redirect"
titleTemplate: false
description: "HTTP 302 sends the browser to another address for now. See when to use 301, 303, 307 or 308 instead, and why curl can send your POST without its data."
headline: "HTTP 302: what the code means, and what happens to a POST"
date: "2026-12-29"
keyword: "http 302"
faq: [{"q": "What does HTTP 302 mean?", "a": "The page is at another address for now. The server names it in the Location header, and the browser goes there by itself."}, {"q": "Is a 302 an error?", "a": "No. It is a normal answer. It becomes a problem when the redirects go round in a circle, or when a program gets a login page where it expected data."}, {"q": "What is the difference between 301 and 302?", "a": "301 is for good, 302 is for now. Browsers may remember a 301 and Google shows the new address. With a 302, the old address stays the official one."}, {"q": "What is the difference between 302 and 307?", "a": "After a 302, a POST usually turns into a GET and loses its data. After a 307, it stays a POST and keeps the data."}, {"q": "Is a 302 redirect bad for SEO?", "a": "Not for a short move. If the page has moved for good, use 301 or 308, because Google then takes it as a sign to show the new address."}]
---

# HTTP 302: what the code means, and what happens to a POST

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-29">29 December 2026</time></p>

<p class="lead">302 means "Found": what you asked for is at another address for now. The server sends that address along, and your browser goes there without asking you. It isn't an error.</p>

The answer is short. The new address is in the `Location` header:

```text
HTTP/1.1 302 Found
Location: /new
```

Setting one up? Choose what it is for, and you get the code that fits and the lines for your server:

<RedirectPick />

## 301, 302, 303, 307 or 308

| Code | Use it when |
| --- | --- |
| 301 | A page has moved for good |
| 302 | A page is somewhere else for now |
| 303 | A form was sent, and a result page follows |
| 307 | Like 302, but the request must arrive unchanged |
| 308 | Like 301, but the request must arrive unchanged |

Two things separate 301 from 302. A browser may remember a 301 without asking the server again, so a wrong one is hard to take back. And [Google](https://developers.google.com/search/docs/crawling-indexing/301-redirects) shows the new page in its results after a 301 or 308, but the old one after a 302, 303 or 307.

## What happens to a POST

People lose data here. The standard allows a program to turn a POST into a GET after a 301 or 302, and nearly all do. I sent a POST with data to a small server of my own and wrote down what arrived behind the redirect:

| Sent with | 301, 302, 303 | 307, 308 |
| --- | --- | --- |
| Form in Chrome | GET, no data | POST with data |
| `fetch` in Chrome and Node.js | GET, no data | POST with data |
| axios | GET, no data | POST with data |
| `curl -L -d` | GET, no data | POST with data |
| `curl -L -X POST -d` | **POST, no data** | POST with data |
| Python `urllib` | GET, no data | Stops with an error |

PUT and DELETE are different. After a 301 or 302, Chrome, Node.js and axios sent a PUT again as a PUT, with its data. Only a 303 made a GET out of it.

Versions: Chrome 159, Node.js 26, axios 1.21, curl 8.7 and Python 3.9.

### The curl trap

The fifth line is the nasty one. With `-X POST`, curl uses POST for every step, but it still drops the data after a 302. Your API gets an empty POST and complains about a missing field, although your command looks right.

`-d` already makes it a POST, so leave out `-X POST`. If the data has to arrive behind the redirect too, say so:

```bash
curl -L --post302 -d "name=jane" https://example.com/old
```

`--post301` and `--post303` do the same for the other two. Better still, call the new address directly.

## When a 302 gets in your way

| What you see | Likely reason |
| --- | --- |
| HTML instead of JSON | You aren't logged in, and the 302 led to the login page |
| "Too many redirects" | Two addresses point to each other |
| Your POST arrives as a GET | See above. The server should send 307 or 308 |
| It only happens with `http://` | The server sends you on to `https://` |
| It only happens without the last slash | The server adds the slash with a redirect |

The last two often hit API calls. Write the address exactly as the documentation does, with `https` and with or without the slash.

For a circle of redirects, this guide goes through [the usual causes behind Cloudflare](https://projects.halit.org/nest-cloudflare-turnstile/blog/too-many-redirects.html).

## See where a 302 goes

curl doesn't follow it unless you add `-L`. This prints the code and the target:

```bash
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" https://example.com/old
```

In the browser, open the developer tools, then **Network**, and tick **Preserve log**. The 302 is the line before the page you ended up on.

In JavaScript, `fetch` follows redirects without telling you. Afterwards, `response.redirected` is `true` and `response.url` is the last address. You can switch that off, but a browser then hides the target:

```js
const response = await fetch("/old", { redirect: "manual" });
// Chrome:  type "opaqueredirect", status 0, no Location
// Node.js: status 302, Location readable
```

To find out whether somebody was sent to the login page, checking `response.redirected` is enough.

Sources: the [HTTP standard](https://www.rfc-editor.org/rfc/rfc9110#section-15.4.3) and Google's [page on redirects](https://developers.google.com/search/docs/crawling-indexing/301-redirects), read on 29 December 2026.

## FAQ

### What does HTTP 302 mean?

The page is at another address for now. The server names it in the Location header, and the browser goes there by itself.

### Is a 302 an error?

No. It is a normal answer. It becomes a problem when the redirects go round in a circle, or when a program gets a login page where it expected data.

### What is the difference between 301 and 302?

301 is for good, 302 is for now. Browsers may remember a 301 and Google shows the new address. With a 302, the old address stays the official one.

### What is the difference between 302 and 307?

After a 302, a POST usually turns into a GET and loses its data. After a 307, it stays a POST and keeps the data.

### Is a 302 redirect bad for SEO?

Not for a short move. If the page has moved for good, use 301 or 308, because Google then takes it as a sign to show the new address.

## Related posts

- [HTTP 401 Unauthorized: find the reason and fix it](/blog/401-error)
- [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)
- [422 error: see which field is wrong](/blog/422-error)
- [application/x-www-form-urlencoded converter and examples](/blog/x-www-form-urlencoded)
- [All posts](/blog/)
