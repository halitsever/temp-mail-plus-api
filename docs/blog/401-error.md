---
title: "401 Error: Find Out Why Your Request Is Refused"
titleTemplate: false
description: "A 401 error means the server doesn't accept your login or token. Paste your curl command or header to find the reason, such as an expired or empty token."
headline: "HTTP 401 Unauthorized: find the reason and fix it"
date: "2026-12-28"
keyword: "401 error"
faq: [{"q": "What does a 401 error mean?", "a": "The server doesn't know who you are. Your login, API key or token is missing, wrong or expired."}, {"q": "How do I fix a 401 error on a website?", "a": "Log out and in again. If that doesn't help, delete the cookies of that site or try a private window. If the page is new to you, check the address too."}, {"q": "What is the difference between 401 and 403?", "a": "With 401 the server doesn't accept your credentials, so new ones can help. With 403 it refuses the request itself, and logging in again as the same user usually changes nothing."}, {"q": "Should I retry after a 401?", "a": "Not with the same token. Get a new one and send the request once more. If that also gives 401, stop, because repeated failures can lock an account."}, {"q": "Is it safe to paste a token here?", "a": "The check runs in your browser and sends nothing. Treat a token like a password all the same: if you have pasted it into a chat or a ticket, create a new one."}]
---

# HTTP 401 Unauthorized: find the reason and fix it

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-28">28 December 2026</time></p>

<p class="lead">A 401 error means that the server doesn't accept who you say you are. The login, key or token is missing, wrong or expired. If you call an API, paste your request here to see which one it is:</p>

<AuthCheck />

The check runs in your browser and sends nothing.

## You saw it on a website

1. Log out and in again. Sessions expire.
2. Delete the cookies of that site, or open it in a private window.
3. Did the browser ask for a user name in a small window? Then the site uses its own password for that area. Ask the owner for it.
4. If the error comes from an app such as Claude Code, the fix is in the app. There it is [`/login`](https://projects.halit.org/claude-code-vps/blog/claude-code-api-error).

## The causes in an API call

We sent these to a small server that shows what arrives:

| You wrote | The server got |
| --- | --- |
| `-H 'Authorization: Bearer $TOKEN'` | `Bearer $TOKEN`, as text |
| An empty variable in JavaScript | `Bearer undefined` |
| `echo ann:secret \| base64` | A password with a line break at the end |

**The shell.** Single quotes keep `$TOKEN` as it is. Use double quotes:

```bash
curl -H "Authorization: Bearer $TOKEN" https://api.example.com/orders
```

**Basic auth by hand.** `echo` adds a line break, and it ends up in the password. Let curl do the work, or use `printf`:

```bash
curl -u ann:secret https://api.example.com/orders
printf %s 'ann:secret' | base64
```

**An expired token.** A JWT carries its end date in the field `exp`, in seconds. The box above reads it. Use your refresh token or log in again.

**A token for another API.** The field `aud` names the API it was made for. A token for `orders` doesn't open `billing`.

## The redirect that eats your token

A request can be right and still arrive without its token. When a redirect leads to another host or port, some clients drop the `Authorization` header. This protects your token from strangers. We tried it with a redirect to another port:

| Client | After the redirect |
| --- | --- |
| `curl -L` | No token, 401 |
| `fetch` in Node.js | No token, 401 |
| Python `urllib` | Token sent, 200 |

So the same call can work in Python and fail in curl. Call the final address directly: `https` instead of `http`, with or without `www`, as the API's documentation writes it. On the same host and port, curl kept the header.

curl has `--location-trusted`, which sends the token along to every host. Only use it when you trust each one.

## Read what the server says

The [HTTP standard](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.2) requires a `WWW-Authenticate` header in every 401 answer. It names the kind of login and often the reason. Many tools hide it, `curl -i` shows it:

```text
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="api", error="invalid_token", error_description="The access token expired"
```

[For Bearer tokens](https://www.rfc-editor.org/rfc/rfc6750#section-3.1), `invalid_token` means expired, withdrawn or damaged. If there is no `error` at all, the server probably saw no token.

`fetch` doesn't throw on a 401. Check `response.status`, or your code will read the error page as data.

## 401 or 403?

| | 401 | 403 |
| --- | --- | --- |
| The server says | I don't accept your login | You may not do this |
| A new token helps | Often | Only with more rights |
| Typical cause | Expired or missing token | Missing role or scope |

## Your own server answers 401

- **Apache with PHP-FPM or a CGI script.** By default, Apache hides the `Authorization` header from the script. [`CGIPassAuth On`](https://httpd.apache.org/docs/2.4/mod/core.html#cgipassauth) changes that.
- **Two servers with different clocks.** A token can be refused as "not valid yet" or expired a few seconds early. Sync the clocks and allow a small difference.
- **Send the header.** Return `WWW-Authenticate` with a reason. Your users then find the fault without asking you.

## Refresh once, then stop

```js
async function call(url, tokens) {
  const send = () => fetch(url, { headers: { Authorization: `Bearer ${tokens.access}` } });
  let response = await send();
  if (response.status === 401) {
    tokens.access = await refresh(tokens.refresh);
    response = await send();
  }
  return response;
}
```

`refresh` is your own function that gets a new token. There is no loop here on purpose. If the new token fails too, send the user to the login page.

## FAQ

### What does a 401 error mean?

The server doesn't know who you are. Your login, API key or token is missing, wrong or expired.

### How do I fix a 401 error on a website?

Log out and in again. If that doesn't help, delete the cookies of that site or try a private window. If the page is new to you, check the address too.

### What is the difference between 401 and 403?

With 401 the server doesn't accept your credentials, so new ones can help. With 403 it refuses the request itself, and logging in again as the same user usually changes nothing.

### Should I retry after a 401?

Not with the same token. Get a new one and send the request once more. If that also gives 401, stop, because repeated failures can lock an account.

### Is it safe to paste a token here?

The check runs in your browser and sends nothing. Treat a token like a password all the same: if you have pasted it into a chat or a ticket, create a new one.

## Related posts

- [HTTP 302: what the code means, and what happens to a POST](/blog/http-302)
- [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)
- [Setting a timeout in axios and handling the error](/blog/axios-timeout)
- [Test a signup email flow end to end](/blog/test-signup-email-flow)
- [422 error: see which field is wrong](/blog/422-error)
- [x-ratelimit headers: what remaining and reset mean](/blog/x-ratelimit-headers)
- [All posts](/blog/)
