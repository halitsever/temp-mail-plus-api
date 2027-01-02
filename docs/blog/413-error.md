---
title: "413 Error: Content Too Large, and How to Raise the Limit"
titleTemplate: false
description: "A 413 error means the upload is larger than the server allows. Choose your server and file size and get the setting for nginx, PHP, Express, IIS and more."
headline: "413 error: the upload is too large, and where the limit is"
date: "2026-12-29"
keyword: "413 error"
faq: [{"q": "What does error 413 mean?", "a": "What you sent is larger than the server allows. It is mostly a file, sometimes a long form or a large JSON request."}, {"q": "How do I fix a 413 error as a visitor?", "a": "Send a smaller file: shrink the picture, compress the PDF or send several files one by one. The limit is on the server, so another browser doesn't help."}, {"q": "How do I fix a 413 error in nginx?", "a": "Set client_max_body_size 20m; in the server block and reload nginx. Without it, nginx allows 1 MB."}, {"q": "Why do I still get a 413 after I raised the limit?", "a": "Something else in front has its own limit, such as Cloudflare, a load balancer or a second nginx. The Server header of the answer shows who sent it."}, {"q": "Is it Payload Too Large or Content Too Large?", "a": "Both are 413. The name was Request Entity Too Large, then Payload Too Large, and is Content Too Large since 2022."}]
---

# 413 error: the upload is too large, and where the limit is

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-29">29 December 2026</time></p>

<p class="lead">413 means that you sent more than the server accepts. It is mostly a file. As a visitor you can only send a smaller one. If the site is yours, you can raise the limit.</p>

<SizeLimit />

The result has a little room on top, because a form adds a few bytes around the file.

## Who sent the 413?

A request often passes two or three servers, and each has its own limit. The lowest one wins. Look at the headers of the answer:

```bash
head -c 30000000 /dev/zero > big.bin
curl -s -o /dev/null -D - -F file=@big.bin https://example.com/upload
```

| Header | Who it was |
| --- | --- |
| `Server: cloudflare` | Cloudflare, or a server behind it |
| `Server: nginx` | nginx |
| No `Server` header | Often your own program |

Cloudflare writes its name on every answer. If your file is under 100 MB, it was most likely the server behind it.

## PHP sends no 413

This costs people hours. I sent files of different sizes to PHP 8.2 with a limit of 1 MB per file and 2 MB for the form:

| Upload | Status | What the script gets |
| --- | --- | --- |
| 1.5 MB | 200 | The form, and the file with error code 1 |
| 3 MB | 200 | **Nothing.** `$_POST` and `$_FILES` are empty |

So a large upload looks like an empty form. If users tell you that "nothing happens", check for it at the top of the script:

```php
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !$_POST && !$_FILES && $_SERVER['CONTENT_LENGTH'] > 0) {
    http_response_code(413);
    exit('This file is too large.');
}
```

For a single file, look at `$_FILES['file']['error']`. A 1 means it is larger than `upload_max_filesize`.

## Why you see a network error instead

A server may close the connection while your browser is still sending. Then the 413 can get lost on the way. The [nginx manual](https://nginx.org/en/docs/http/ngx_http_core_module.html#client_max_body_size) says so too: browsers can't show this error correctly.

I sent 30 MB twelve times to a small Node.js server on my own computer. It answers 413 before the upload is finished:

| Sent with | Saw the 413 | Network error |
| --- | --- | --- |
| `fetch` in Chrome | 12 | 0 |
| `fetch` in Node.js | 3 | 9 (`EPIPE`) |

Over a real connection it can go wrong in the browser as well. So an upload that fails with a network error, and only with large files, is probably a 413. Check the size in the browser before you send it:

```js
const file = input.files[0];
if (file.size > 20 * 1024 * 1024) alert("Please choose a file under 20 MB.");
```

Keep the limit on the server as well, because this check is easy to get around.

## The limit is raised, and the 413 is still there

- **nginx:** a `location` block can have its own, lower value. `sudo nginx -T | grep client_max` shows all of them.
- **WordPress and other PHP sites:** you need both, nginx or Apache and PHP. The upload page of WordPress shows the PHP limit.
- **Express:** `express.json()` must come before your routes, and only once. The first one with a low limit decides.
- **Not reloaded:** nginx and PHP read their settings when they start.

## Large files: go around the server

Beyond a few hundred megabytes, a higher limit is the wrong way. One broken connection, and the user starts from zero. Let the browser send the file straight to storage such as S3, with a link your server makes for it. Your server then never sees the file.

Sources: the [HTTP standard](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.14), and the pages on limits by [Cloudflare](https://developers.cloudflare.com/workers/platform/limits/), [Vercel](https://vercel.com/docs/functions/limitations), [AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html), [Apache](https://httpd.apache.org/docs/2.4/mod/core.html#limitrequestbody) and [IIS](https://learn.microsoft.com/en-us/iis/configuration/system.webserver/security/requestfiltering/requestlimits/), read on 29 December 2026. I tested PHP, Caddy and Node.js myself. The other settings come from their manuals.

## FAQ

### What does error 413 mean?

What you sent is larger than the server allows. It is mostly a file, sometimes a long form or a large JSON request.

### How do I fix a 413 error as a visitor?

Send a smaller file: shrink the picture, compress the PDF or send several files one by one. The limit is on the server, so another browser doesn't help.

### How do I fix a 413 error in nginx?

Set client_max_body_size 20m; in the server block and reload nginx. Without it, nginx allows 1 MB.

### Why do I still get a 413 after I raised the limit?

Something else in front has its own limit, such as Cloudflare, a load balancer or a second nginx. The Server header of the answer shows who sent it.

### Is it Payload Too Large or Content Too Large?

Both are 413. The name was Request Entity Too Large, then Payload Too Large, and is Content Too Large since 2022.

## Related posts

- [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)
- [422 error: see which field is wrong](/blog/422-error)
- [HTTP 302: what the code means, and what happens to a POST](/blog/http-302)
- [503 error: the server is there, but not ready](https://projects.halit.org/nest-cloudflare-turnstile/blog/503-error.html)
- [x-ratelimit headers: what remaining and reset mean](/blog/x-ratelimit-headers)
- [All posts](/blog/)
