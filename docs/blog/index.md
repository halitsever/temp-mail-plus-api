---
title: "Temp Mail and Email Testing Guides for Developers"
titleTemplate: false
description: "Disposable email and HTTP guides for developers: temp mail services, blocking throwaway domains, signup tests, URL encoding, form bodies and axios timeouts."
---

# Temp mail and email testing blog

<p class="lead">Articles about disposable email from a developer's side: what the services do, how to read an inbox from code, how to block throwaway domains in your own app and how to test signup mail. They are written by the author of temp-mail-plus-api, an unofficial Node.js client for tempmail.plus that is not affiliated with Temp Mail Plus.</p>

## [Gmail alias: make one in a second and send from it](/blog/gmail-alias)

Type your address and a word to get a Gmail alias that works at once. How to filter it, send mail from it, and get a second Gmail address on one account.

## [Gmail temp mail: plus aliases, dots or a separate inbox](/blog/gmail-temp-mail)

Can Gmail give you a temporary email? What plus addressing and dot aliases really do, where they fall short, and when a disposable inbox is the better choice.

## [How free disposable email services work](/blog/free-disposable-email)

What happens behind a free disposable email address: domains and MX records, catch-all inboxes, mailbox lifetimes, public inboxes and reading one from code.

## [How to detect disposable email domains in Node.js](/blog/detect-disposable-email-domains)

Derive the domain from an email address in Node.js, match it and its parent domains against a disposable domain blocklist, and test it with real domains.

## [Mailinator alternatives for testing signup emails](/blog/mailinator-alternatives)

11 Mailinator alternatives by what you need: a quick throwaway address, a private inbox, a free API, or a tool that catches your app's mail. Limits checked.

## [How to call the temp-mail.org API](/blog/temp-mail-org-api)

Type an address and get its MD5 hash and a ready request for the temp-mail.org API in curl, Node.js or Python. With plans, endpoints and common errors.

## [Temp Mail Plus explained: the service and its web API](/blog/what-is-temp-mail-plus)

How tempmail.plus works: set a PIN code, which domains such as mailto.plus belong to it, when mail is deleted, and what its secret address is for.

## [Calling the Temp Mail Plus endpoints from Python and Node.js](/blog/temp-mail-api-python)

Read a tempmail.plus inbox from Node.js with temp-mail-plus-api, and see what the same three requests look like in Python with requests. No API key needed.

## [Test a signup email flow end to end](/blog/test-signup-email-flow)

A Playwright test that signs up with a fresh disposable address, polls the inbox with expect.poll, opens the confirmation link and cleans up after itself.

## [What encodeURIComponent escapes, and the bug it prevents](/blog/encodeuricomponent)

What encodeURIComponent escapes and what it leaves alone, how it differs from encodeURI, and how a plus sign in an email address breaks an unencoded query.

## [Building and parsing query strings with URLSearchParams](/blog/urlsearchparams)

How URLSearchParams builds and parses query strings in JavaScript and Node.js: append, get, set, toString, why + turns into a space, and form bodies.

## [application/x-www-form-urlencoded converter and examples](/blog/x-www-form-urlencoded)

Convert JSON to an x-www-form-urlencoded body and back, and copy the request for curl, fetch, axios, Python or PHP. With the format explained by example.

## [Regex special characters, and how to escape them](/blog/regex-special-characters)

The 14 regex special characters and what each one does. Type a text to get it escaped for JavaScript, Python, PHP, Java, C#, grep or sed, ready to copy.

## [Email regex for JavaScript, with a checker](/blog/email-validation-javascript)

Test an email regex on real addresses, see why each one passes or fails, and find out if the pattern can freeze. With code for JavaScript, Python and PHP.

## [HTTP 401 Unauthorized: find the reason and fix it](/blog/401-error)

A 401 error means the server doesn't accept your login or token. Paste your curl command or header to find the reason, such as an expired or empty token.

## [413 error: the upload is too large, and where the limit is](/blog/413-error)

The setting for nginx, Apache, PHP, Express, Caddy and IIS, the fixed limits of Cloudflare, Vercel and Lambda, and why PHP answers 200.

## [HTTP 302: what the code means, and what happens to a POST](/blog/http-302)

HTTP 302 sends the browser to another address for now. See when to use 301, 303, 307 or 308 instead, and why curl can send your POST without its data.

## [x-ratelimit headers: what remaining and reset mean](/blog/x-ratelimit-headers)

Paste rate limit headers and see what is left and when the limit resets. What x-ratelimit-reset holds at GitHub, X, Discord, OpenRouter, OpenAI and Claude.

## [422 error: see which field is wrong](/blog/422-error)

A 422 error means the server read your data but refused a value in it. Paste the answer to see each field and what to send, or fix it as a visitor.

## [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)

A 409 error means your request clashes with something the server already has. What to do as a visitor, and how to find and fix the conflict in an API.

## [Axios timeout: the default, the setting and the error](/blog/axios-timeout)

The axios default timeout is 0, so a request can wait forever. Build the code for Node.js or the browser, with a total limit, retries and the right error check.

## [The Sec-CH-UA header explained, with real browser values](/blog/sec-ch-ua)

The Sec-CH-UA header and UA client hints, captured from real Chrome: brand list, fake brand, Sec-CH-UA-Platform values, which browsers send it, and axios.
