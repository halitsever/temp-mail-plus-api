---
title: "Axios Default Timeout: Set It, Catch It, Copy the Code"
titleTemplate: false
description: "The axios default timeout is 0, so a request can wait forever. Build the code for Node.js or the browser, with a total limit, retries and the right error check."
headline: "Axios timeout: the default, the setting and the error"
date: "2026-11-28"
updated: "2027-01-01"
keyword: "axios default timeout"
faq: [{"q": "What is the default timeout in axios?", "a": "0, which means no timeout. The axios README shows the option as timeout: 1000 with the comment default is 0 (no timeout). axios.defaults.timeout and axios.create().defaults.timeout both read 0."}, {"q": "What error does an axios timeout throw?", "a": "An AxiosError with code ECONNABORTED and a message such as timeout of 500ms exceeded. With transitional.clarifyTimeoutError set to true, or with the fetch adapter, the code is ETIMEDOUT instead."}, {"q": "How do I set a timeout for one axios request?", "a": "Pass timeout in that request's config, for example axios.get(url, { timeout: 5000 }). It overrides the instance default for that call only."}, {"q": "Is the axios timeout a limit on the whole request?", "a": "In a browser, yes. Not in Node.js with the default http adapter: there it fires when the socket stays silent for that long, so a server that keeps sending small chunks can run past it. Add signal: AbortSignal.timeout(ms) for a hard total limit."}, {"q": "Should I retry after an axios timeout?", "a": "For a GET, two or three tries are fine. For a POST, only if the server can recognise a repeat, for example by an idempotency key. The first request may have been saved even though no answer came back."}, {"q": "What is a good axios timeout?", "a": "Take the slowest answer you still accept and add some room. 5 to 10 seconds suits most API calls that a person is waiting for. Uploads and reports need their own, longer value on that one request."}]
---

# Axios timeout: the default, the setting and the error

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">The axios default timeout is <code>0</code>, which means no timeout at all. A request to a server that never answers keeps your script or test hanging until something else kills it. The option also means two different things: in a browser it limits the whole request, in Node.js only the silence between two pieces of data.</p>

Pick where your code runs and how long you can wait. The builder writes the request, the check for the timeout error and the retry.

<AxiosTimeout />

The generated code was run with axios 1.21.1 in Node.js and in Chrome, against a local server that answered, failed, stayed silent, trickled data or stalled halfway. It stopped where the builder says it does, and a plain 500 error was passed on without a retry.

## The default is no timeout

The request config in the [axios README](https://github.com/axios/axios) documents the option like this:

```js
// `timeout` specifies the number of milliseconds before the request times out.
// If the request takes longer than `timeout`, Axios aborts it.
timeout: 1000, // default is `0` (no timeout)
```

The same README adds a note to set a timeout in production, because without one a stalled request can hang indefinitely. Both defaults read zero on axios 1.22.0:

```js
axios.defaults.timeout;          // 0
axios.create().defaults.timeout; // 0
```

## Three places to set it

```js
const axios = require("axios");

// 1. Library default, for every request from the global axios
axios.defaults.timeout = 2500;

// 2. Instance default
const api = axios.create({ baseURL: "https://example.com/api", timeout: 10000 });

// 3. One request, overriding the instance
await api.get("/slow-report", { timeout: 30000 });
```

The request config wins over the instance, and the instance wins over the library default.

## The error you get

Pointed at a local server that waits two seconds before answering, a request with `timeout: 500` failed like this with axios 1.22.0 on Node.js 22:

```text
code:    ECONNABORTED
message: timeout of 500ms exceeded
```

The README's [timeout section](https://github.com/axios/axios#handling-timeouts) checks for both codes, because `transitional: { clarifyTimeoutError: true }` switches the code to `ETIMEDOUT`:

```js
try {
  const res = await api.get("/data", { timeout: 5000 });
  console.log(res.data);
} catch (error) {
  if (axios.isAxiosError(error) && (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT")) {
    console.error("Request timed out");
  } else {
    throw error;
  }
}
```

`ECONNABORTED` also appears when a request is aborted for other reasons, so the message is the more precise signal if you need to tell them apart.

## What the timeout does not cover

In Node.js the default http adapter hands the value to the socket, so it measures silence, not total time. These runs used axios 1.22.0, Node.js 22.22.1 and `timeout: 500` against a local server:

| Server behaviour | Result | After |
| --- | --- | --- |
| Waits 2 s, then answers | `ECONNABORTED`, timeout of 500ms exceeded | 547 ms |
| Sends a byte every 300 ms for 2.4 s | Success | 2,423 ms |
| Sends headers, then goes quiet for 2 s | `ERR_BAD_RESPONSE`, stream has been aborted | 513 ms |
| Unreachable address, connect never completes | `ECONNABORTED`, timeout of 500ms exceeded | 506 ms |
| Byte every 300 ms, `adapter: "fetch"` | `ETIMEDOUT`, timeout of 500ms exceeded | 505 ms |

Three things follow from that table:

- A slow download that keeps trickling data never times out, however long it takes.
- Once the response headers have arrived, a stall shows up as `ERR_BAD_RESPONSE`, so a catch block that only checks `ECONNABORTED` misses it.
- The connect phase is covered. A host that never accepts the connection fails on time.

A browser is stricter. With `timeout: 400` in Chrome, the trickling server was cut off after about 400 ms with `ECONNABORTED`, because the browser's [XMLHttpRequest timeout](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/timeout) counts the whole request. So the same axios line can pass in a Node.js test and fail for a user on a slow connection, or the other way round.

The fetch adapter behaves like the browser: there the timeout is a total limit and the code is `ETIMEDOUT` without any transitional flag. For a total limit on the http adapter, add a signal, described below.

## A POST with a timeout

The config object is the third argument of `post`, after the body:

```js
await axios.post(
  "https://example.com/api/items",
  { name: "test" },
  { timeout: 5000 },
);
```

Putting `timeout` in the second argument by mistake sends it as part of the JSON body and leaves the request without a limit.

## A hard limit with AbortSignal

axios supports `AbortController` through the `signal` option. With [AbortSignal.timeout()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static) you get a signal that aborts on its own after the given time:

```js
await axios.get("https://example.com/api/data", { signal: AbortSignal.timeout(5000) });
```

An aborted request rejects with `axios.CanceledError` (code `ERR_CANCELED`), which `axios.isCancel(error)` recognises. Both options can sit on one request: `timeout` catches a silent server early and the signal caps the total. With `timeout: 500` and `AbortSignal.timeout(1000)`, the trickling server from the table above was cut off at 1,006 ms instead of running to 2.4 s:

```js
await axios.get(url, { timeout: 5000, signal: AbortSignal.timeout(30000) });
```

Use `timeout` when you want axios's own error, and a signal when one limit should cover several steps or be cancelled from outside.

## How this project's client uses it

`temp-mail-plus-api` is an unofficial client for tempmail.plus. It is not affiliated with or endorsed by Temp Mail Plus.

The client creates one axios instance per address and sets the timeout to 10 seconds unless you pass another value ([src/http.client.ts](https://github.com/halitsever/temp-mail-plus-api/blob/main/src/http.client.ts)):

```ts
this.axiosInstance = axios.create({
    timeout: options?.timeout ?? 10_000,
    baseURL: this.baseUrl,
    headers: this.defaultHeaders
});
```

So you can shorten it for a test suite or lengthen it on a slow network:

```js
const TempMail = require("temp-mail-plus-api");
const inbox = new TempMail(TempMail.generateEmail().email, { timeout: 5000 });
const res = await inbox.fetchInbox();
if (!res.success) console.error(res.error); // 'timeout of 5000ms exceeded' when it fires
```

The client does not throw on a timeout. Like every other failure, it resolves to `{ success: false, error }` with the axios message and logs nothing. The [signup test post](/blog/test-signup-email-flow) shows a polling loop where a short timeout per request keeps one slow answer from eating the whole test budget.

## FAQ

### What is the default timeout in axios?

0, which means no timeout. The axios README shows the option as timeout: 1000 with the comment default is 0 (no timeout). axios.defaults.timeout and axios.create().defaults.timeout both read 0.

### What error does an axios timeout throw?

An AxiosError with code ECONNABORTED and a message such as timeout of 500ms exceeded. With transitional.clarifyTimeoutError set to true, or with the fetch adapter, the code is ETIMEDOUT instead.

### How do I set a timeout for one axios request?

Pass timeout in that request's config, for example axios.get(url, { timeout: 5000 }). It overrides the instance default for that call only.

### Is the axios timeout a limit on the whole request?

In a browser, yes. Not in Node.js with the default http adapter: there it fires when the socket stays silent for that long, so a server that keeps sending small chunks can run past it. Add signal: AbortSignal.timeout(ms) for a hard total limit.

### Should I retry after an axios timeout?

For a GET, two or three tries are fine. For a POST, only if the server can recognise a repeat, for example by an idempotency key. The first request may have been saved even though no answer came back.

### What is a good axios timeout?

Take the slowest answer you still accept and add some room. 5 to 10 seconds suits most API calls that a person is waiting for. Uploads and reports need their own, longer value on that one request.

## Related posts

- [application/x-www-form-urlencoded converter and examples](/blog/x-www-form-urlencoded)
- [Calling the Temp Mail Plus endpoints from Python and Node.js](/blog/temp-mail-api-python)
- [Test a signup email flow end to end](/blog/test-signup-email-flow)
- [HTTP 401 Unauthorized: find the reason and fix it](/blog/401-error)
- [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)
- [422 error: see which field is wrong](/blog/422-error)
- [All posts](/blog/)
