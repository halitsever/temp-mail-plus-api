---
title: "Retry-After Header: How Long to Wait After a 429 Error"
titleTemplate: false
description: "Paste the headers of a 429 response and see when you can send again. Reads Retry-After and X-RateLimit headers from GitHub, OpenAI, Discord and others."
headline: "Retry-After: how long to wait after a 429"
date: "2027-01-02"
keyword: "retry-after"
faq: [{"q": "What is the Retry-After header?", "a": "It tells a program how long to wait before it sends the next request. The value is a number of seconds or a date. Servers send it with 429 and 503, and sometimes with a redirect."}, {"q": "Is Retry-After in seconds or milliseconds?", "a": "In seconds. Retry-After: 120 means two minutes. A few APIs, such as OpenAI, add a header of their own called retry-after-ms that counts in milliseconds."}, {"q": "Does a 429 response always have Retry-After?", "a": "No. The standard says a 429 may include it. Without it, look at the rate limit headers, or wait 1 second, then 2, 4 and 8."}, {"q": "What does x-ratelimit-remaining: 0 mean?", "a": "You have used up your requests for this time window. The reset header next to it says when the window ends."}, {"q": "Is x-ratelimit-reset a time or a number of seconds?", "a": "That depends on the API. GitHub sends a clock time in seconds since 1970, OpenRouter the same in milliseconds, and OpenAI a duration such as 6m0s."}, {"q": "Does fetch wait for Retry-After by itself?", "a": "No. In our test neither fetch in Node.js and Chrome nor axios sent the request again. curl does it with --retry."}]
---

# Retry-After: how long to wait after a 429

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2027-01-02">2 January 2027</time></p>

<p class="lead">A 429 means you sent too many requests. The Retry-After header says how many seconds to wait, or gives a date. If it isn't there, the rate limit headers usually hold the answer.</p>

Paste what the server sent, and you get the waiting time:

<RetryAfter />

## What Retry-After looks like

The [HTTP standard](https://www.rfc-editor.org/rfc/rfc9110#section-10.2.3) allows two forms:

```text
Retry-After: 120
Retry-After: Sat, 02 Jan 2027 09:30:00 GMT
```

The first is a number of seconds, counted from the moment you got the answer. The second is a date, always in GMT. Code that only expects a number turns the date into `NaN`, and then often doesn't wait at all.

Servers also send it with a 503, when they are down for a while. A 429 doesn't have to carry it: [the standard](https://www.rfc-editor.org/rfc/rfc6585#section-4) only says that it may.

## When there is no Retry-After

Look for three headers that most APIs send in some form:

| Header | Meaning |
| --- | --- |
| `x-ratelimit-limit` | Requests you get per time window |
| `x-ratelimit-remaining` | Requests you have left |
| `x-ratelimit-reset` | When the window ends |

They were never standardised, so the last one is a trap. Every API writes it in its own way:

| API | What the reset header holds |
| --- | --- |
| [GitHub](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) | Clock time, seconds since 1970 |
| [X](https://docs.x.com/x-api/fundamentals/rate-limits) | The same, but spelled `x-rate-limit-reset` |
| [Discord](https://docs.discord.com/developers/topics/rate-limits) | The same, plus `x-ratelimit-reset-after` in seconds |
| [OpenRouter](https://openrouter.ai/docs/api-reference/limits) | Clock time in milliseconds |
| [OpenAI](https://developers.openai.com/api/docs/guides/rate-limits) | A duration such as `1s` or `6m0s` |
| [Claude](https://platform.claude.com/docs/en/api/rate-limits) | A full date, in `anthropic-ratelimit-…-reset` |

Quick check for a plain number: ten digits are seconds since 1970, thirteen digits are milliseconds, and a small number is the time left.

An API with several limits sends one set for each, for example for requests and for tokens. Only the one with 0 remaining holds you up.

A new standard is on its way. In [the draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/), one header says it all. Here 50 requests are left, and more come in 30 seconds:

```text
RateLimit: "default";r=50;t=30
```

## Who waits by itself, and who doesn't

I set up a small server that answers the first request with a 429 and `Retry-After: 3`, and watched what came next:

| Client | What it did |
| --- | --- |
| `fetch` in Node.js 26 | Nothing, you get the 429 |
| `fetch` in Chrome 159 | Nothing, you get the 429 |
| Chrome, page opened directly | Nothing, no second try |
| axios | Throws an error, no second try |
| `curl` | Nothing |
| `curl --retry 2` | Waited 3 seconds and tried again |

curl understood the date form too. In Python, the `Retry` class of [urllib3](https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html) follows Retry-After after a 413, 429 or 503.

### Retry-After is null in the browser

Your page calls an API on another address, you see `Retry-After` under Network, but `response.headers.get("retry-after")` gives `null`. The browser hides it on purpose. The API has to allow it with this header:

```text
Access-Control-Expose-Headers: Retry-After, X-RateLimit-Remaining
```

With that line, Chrome showed both values in my test. Without it, both were `null`. If the API isn't yours, call it from your own server.

## Wait and try again in JavaScript

This reads both forms, and falls back to 1, 2 and 4 seconds when the header is missing:

```js
async function fetchPatiently(url, options, { tries = 4, maxWait = 60 } = {}) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, options);
    if (![429, 503].includes(response.status) || attempt === tries) return response;

    const header = response.headers.get("retry-after");
    let seconds = 2 ** (attempt - 1);
    if (/^\d+$/.test(header ?? "")) seconds = Number(header);
    else if (Date.parse(header)) seconds = (Date.parse(header) - Date.now()) / 1000;

    if (seconds > maxWait) return response;
    const extra = Math.random() * 0.5;
    await new Promise((done) => setTimeout(done, (Math.max(seconds, 0) + extra) * 1000));
  }
}
```

The random half second keeps ten copies of your program from all coming back at the same moment. `maxWait` hands the 429 back to you when the server asks for an hour.

Only repeat requests that may safely arrive twice. A GET is fine. For a payment, use the key against double requests that the API offers.

## A 429 that waiting doesn't fix

Some APIs also send 429 when your quota or credit is gone. [OpenAI](https://developers.openai.com/api/docs/guides/rate-limits) can add `x-should-retry: false`, and [Claude](https://platform.claude.com/docs/en/api/rate-limits) leaves out `retry-after` once you reach your spend cap. Read the error text before you build a loop around it.

API documentation read and tests run on 2 January 2027, with curl 8.7.

## FAQ

### What is the Retry-After header?

It tells a program how long to wait before it sends the next request. The value is a number of seconds or a date. Servers send it with 429 and 503, and sometimes with a redirect.

### Is Retry-After in seconds or milliseconds?

In seconds. `Retry-After: 120` means two minutes. A few APIs, such as OpenAI, add a header of their own called `retry-after-ms` that counts in milliseconds.

### Does a 429 response always have Retry-After?

No. The standard says a 429 may include it. Without it, look at the rate limit headers, or wait 1 second, then 2, 4 and 8.

### What does x-ratelimit-remaining: 0 mean?

You have used up your requests for this time window. The reset header next to it says when the window ends.

### Is x-ratelimit-reset a time or a number of seconds?

That depends on the API. GitHub sends a clock time in seconds since 1970, OpenRouter the same in milliseconds, and OpenAI a duration such as `6m0s`.

### Does fetch wait for Retry-After by itself?

No. In our test neither `fetch` in Node.js and Chrome nor axios sent the request again. curl does it with `--retry`.

## Related

- [axios timeout: set it, catch it, and what the default is](/blog/axios-timeout)
- [HTTP 302: what the code means, and what happens to a POST](/blog/http-302)
