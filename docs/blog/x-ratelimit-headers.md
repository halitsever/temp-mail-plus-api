---
title: "X-RateLimit Headers: What Remaining and Reset Mean"
titleTemplate: false
description: "Paste rate limit headers and see what is left and when the limit resets. What x-ratelimit-reset holds at GitHub, X, Discord, OpenRouter, OpenAI and Claude."
headline: "x-ratelimit headers: what remaining and reset mean"
date: "2027-01-02"
keyword: "x-ratelimit-remaining"
faq: [{"q": "What does x-ratelimit-remaining mean?", "a": "The number of requests you have left in the current time window. At 0, the next request is refused until the time in the reset header."}, {"q": "Is x-ratelimit-reset a time or a number of seconds?", "a": "That depends on the API. GitHub sends a clock time in seconds since 1970, OpenRouter the same in milliseconds, and OpenAI a duration such as 6m0s."}, {"q": "Should I wait for x-ratelimit-reset or Retry-After?", "a": "Retry-After, when both are there. It says when you may try again. OpenAI says not to plan a retry with its reset headers, because they tell when the whole limit is back."}, {"q": "Why is x-ratelimit-remaining null in my browser code?", "a": "The browser hides it when the API is on another address. The API has to list the header in Access-Control-Expose-Headers."}]
---

# x-ratelimit headers: what remaining and reset mean

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2027-01-02">2 January 2027</time></p>

<p class="lead">APIs use these headers to tell you how many requests you have left, and when you get new ones. They look alike everywhere, but the reset header means something different at almost every API.</p>

Paste yours and read what it says:

<RateLimit />

## The three headers

| Header | Meaning |
| --- | --- |
| `x-ratelimit-limit` | Requests you get per time window |
| `x-ratelimit-remaining` | Requests you have left |
| `x-ratelimit-reset` | When the window ends |

Look at them on any answer, not only on an error. With curl:

```bash
curl -sI https://api.github.com/users/octocat | grep -i ratelimit
```

## What the reset header holds

These headers were never standardised. Every API fills the last one in its own way:

| API | What you get |
| --- | --- |
| [GitHub](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) | Clock time, seconds since 1970 |
| [X](https://docs.x.com/x-api/fundamentals/rate-limits) | The same, but spelled `x-rate-limit-reset` |
| [Discord](https://docs.discord.com/developers/topics/rate-limits) | The same, plus `x-ratelimit-reset-after` in seconds |
| [OpenRouter](https://openrouter.ai/docs/api-reference/limits) | Clock time in milliseconds |
| [OpenAI](https://developers.openai.com/api/docs/guides/rate-limits) | A duration such as `1s` or `6m0s` |
| [Claude](https://platform.claude.com/docs/en/api/rate-limits) | A full date, in `anthropic-ratelimit-…-reset` |

Quick check for a plain number: ten digits are seconds since 1970, thirteen digits are milliseconds, and a small number is the time left.

**At OpenAI and Claude, reset is not "try again then".** It is the moment the *whole* limit is back, and you can often send again sooner. OpenAI says not to plan a retry with these headers. Follow [Retry-After](https://projects.halit.org/shotsnap/blog/retry-after-header.html) when it is there.

Both also send one set for each limit, for example for requests and for tokens. The one with 0 remaining holds you up.

## Slow down before you hit 0

Read the headers after each request, and pause when nothing is left. This one is for APIs that send a clock time in seconds, such as GitHub:

```js
async function politeFetch(url, options) {
  const response = await fetch(url, options);
  const left = response.headers.get("x-ratelimit-remaining");
  const reset = Number(response.headers.get("x-ratelimit-reset"));

  if (left === "0" && reset) {
    const wait = reset * 1000 - Date.now();
    if (wait > 0) await new Promise((done) => setTimeout(done, wait));
  }
  return response;
}
```

It waits before it returns, so the next call starts with a fresh limit. At GitHub that can take up to an hour.

## When the header is missing in your code

**In the browser.** You see the header under Network, but `response.headers.get("x-ratelimit-remaining")` gives `null`. The browser hides it when the API is on another address, unless the API sends this line:

```text
Access-Control-Expose-Headers: Retry-After, X-RateLimit-Remaining
```

With that line, Chrome showed both values in my test. Without it, both were `null`. If the API isn't yours, call it from your own server.

**On an ESP32.** By default, the Arduino `HTTPClient` only keeps headers you asked for before the request:

```cpp
const char* keys[] = {"x-ratelimit-remaining", "x-ratelimit-reset"};
http.collectHeaders(keys, 2);
int status = http.GET();
String left = http.header("x-ratelimit-remaining");
```

This comes from [the library's source](https://github.com/espressif/arduino-esp32/blob/master/libraries/HTTPClient/src/HTTPClient.cpp). I have not run it on a board.

## The new standard

[A draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/) puts everything in one header. Here 50 requests are left, and more come in 30 seconds:

```text
RateLimit: "default";r=50;t=30
```

API documentation read and browser tests run on 2 January 2027.

## FAQ

### What does x-ratelimit-remaining mean?

The number of requests you have left in the current time window. At 0, the next request is refused until the time in the reset header.

### Is x-ratelimit-reset a time or a number of seconds?

That depends on the API. GitHub sends a clock time in seconds since 1970, OpenRouter the same in milliseconds, and OpenAI a duration such as `6m0s`.

### Should I wait for x-ratelimit-reset or Retry-After?

Retry-After, when both are there. It says when you may try again. OpenAI says not to plan a retry with its reset headers, because they tell when the whole limit is back.

### Why is x-ratelimit-remaining null in my browser code?

The browser hides it when the API is on another address. The API has to list the header in `Access-Control-Expose-Headers`.

## Related

- [Error 429: when can you try again?](https://projects.halit.org/shotsnap/blog/http-429-too-many-requests.html)
- [axios timeout: set it, catch it, and what the default is](/blog/axios-timeout)
- [HTTP 302: what the code means, and what happens to a POST](/blog/http-302)
