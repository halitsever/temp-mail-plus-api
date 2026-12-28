---
title: "x-www-form-urlencoded: Converter, Format and Examples"
titleTemplate: false
description: "Convert JSON to an x-www-form-urlencoded body and back, and copy the request for curl, fetch, axios, Python or PHP. With the format explained by example."
headline: "application/x-www-form-urlencoded converter and examples"
date: "2026-11-28"
updated: "2026-12-26"
keyword: "application/x-www-form-urlencoded"
faq: [{"q": "What is application/x-www-form-urlencoded?", "a": "The content type for a request body made of key=value pairs joined by &, encoded the same way as a URL query string. It is the default encoding of an HTML form sent with method post."}, {"q": "What does x-www-form-urlencoded look like?", "a": "Key and value pairs joined by &, with = between each key and value, for example field1=value1&field2=value2. Non-alphanumeric characters are percent-encoded and spaces become +."}, {"q": "How do I convert JSON to x-www-form-urlencoded?", "a": "In JavaScript, new URLSearchParams(object).toString() does it for flat data. Lists and nested objects need a naming convention first, such as tags[]=a or address[city]=Izmir. The converter on this page writes all the common ones."}, {"q": "When should I use multipart/form-data instead?", "a": "MDN says to use multipart/form-data when a form includes files or a lot of data, because percent-encoding makes the urlencoded format a poor fit for binary content."}, {"q": "How do I send form-urlencoded data with axios?", "a": "Pass a URLSearchParams object as the data. A plain object is sent as JSON unless you also set the Content-Type header to application/x-www-form-urlencoded, in which case axios 1.x serializes it for you."}, {"q": "How do I send x-www-form-urlencoded with curl?", "a": "curl -d sends the data as written with this content type. Use --data-urlencode for each value that contains spaces, &, + or @, so curl encodes it first."}]
---

# application/x-www-form-urlencoded converter and examples

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2026-12-26">26 December 2026</time></p>

<p class="lead"><code>application/x-www-form-urlencoded</code> is the content type for a request body made of <code>key=value</code> pairs joined by <code>&amp;</code>, encoded like a URL query string. An HTML form uses it by default, and many older APIs and OAuth token endpoints still expect it. Paste your data below to convert it. After that comes the format itself, the charset question, and curl, fetch and axios.</p>

## Convert JSON to a form body and back

Everything runs in your browser, nothing is sent anywhere.

<FormBody />

Not sure which style for lists your server wants? PHP and Rails read `tags[]=a`. Java servlets, Go and Python's `parse_qs` read the repeated `tags=a&tags=b`. When you decode a body, every value stays a string, because the format has no numbers, booleans or null.

## The format

[MDN's POST page](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/POST) describes it: keys and values are encoded in key-value tuples separated by `&`, with `=` between the key and the value. Non-alphanumeric characters in keys and values are percent-encoded. A space becomes `+`.

```http
POST /test HTTP/1.1
Host: example.com
Content-Type: application/x-www-form-urlencoded
Content-Length: 27

field1=value1&field2=value2
```

It is the default encoding of an HTML `<form method="post">`. The other two a form can send are `multipart/form-data` and `text/plain`. A form with `method="get"` uses the same encoding, but puts the string in the URL's query instead of the body.

## What charset=UTF-8 means

You will often see the header as `application/x-www-form-urlencoded; charset=UTF-8`. Clients add it themselves: `fetch` with a URLSearchParams body sent `application/x-www-form-urlencoded;charset=UTF-8`, and axios sent `;charset=utf-8`. The [URL Standard](https://url.spec.whatwg.org/#application/x-www-form-urlencoded) says only UTF-8 is conforming for this format, so the parameter states what a modern parser assumes anyway. Some servers still compare the header as a whole string, which is the main reason to match what an API's own pages send.

## Arrays and nested values

The format has no arrays. A list is a key repeated, and every library picks its own convention:

```js
new URLSearchParams([["tag", "a"], ["tag", "b"]]).toString();
// tag=a&tag=b
new URLSearchParams({ tag: ["a", "b"] }).toString();
// tag=a%2Cb   (the array was turned into the string "a,b")
```

axios uses brackets when it serializes an object, shown in the next section. Check which one the server reads before you pick.

## Compared with JSON and multipart

| | `x-www-form-urlencoded` | `application/json` | `multipart/form-data` |
| --- | --- | --- | --- |
| Body | `a=1&b=two+words` | `{"a":1,"b":"two words"}` | Parts separated by a boundary |
| Types | Strings only | Strings, numbers, booleans, null, nesting | Strings and files |
| Nested data | Only by naming convention, such as `a[b]=1` | Native | Only by naming convention |
| Files | Not suitable | Base64 at best | Designed for it |

MDN says the percent-encoding is the reason this type is not suitable for binary data, and points to `multipart/form-data` for files.

## Sending it from JavaScript

With `fetch`, pass a URLSearchParams object. The content type is set for you:

```js
await fetch("https://example.com/test", {
  method: "POST",
  body: new URLSearchParams({ field1: "value1", field2: "value 2" }),
});
// body: field1=value1&field2=value+2
```

With axios, a plain object becomes JSON. The [axios README](https://github.com/axios/axios) says to use URLSearchParams for this format:

```js
const params = new URLSearchParams({ foo: "bar" });
params.append("extraparam", "value");
axios.post("/foo", params);
```

axios 1.x has a second way: set the header and pass the object. It then serializes the object itself. With axios 1.22.0 a local echo server received these bodies:

```js
const data = { a: 1, b: "two words", c: [1, 2], d: { e: "f" } };

await axios.post(url, data);
// application/json
// {"a":1,"b":"two words","c":[1,2],"d":{"e":"f"}}

await axios.post(url, data, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
// application/x-www-form-urlencoded
// a=1&b=two+words&c%5B%5D=1&c%5B%5D=2&d%5Be%5D=f   (c[]=1&c[]=2&d[e]=f)
```

## Sending it with curl

`curl -d` sets the content type to `application/x-www-form-urlencoded` but sends the text exactly as you typed it. `--data-urlencode` encodes each value first. Against the same echo server, with curl 8.18:

```bash
curl -d 'email=dev+signup@mailto.plus&note=a b' http://localhost:3000/
# body: email=dev+signup@mailto.plus&note=a b

curl --data-urlencode 'email=dev+signup@mailto.plus' --data-urlencode 'note=a b & c' http://localhost:3000/
# body: email=dev%2Bsignup%40mailto.plus&note=a+b+%26+c
```

The first body looks fine but is wrong: a parser turns every `+` into a space, so the server reads the address as `dev signup@mailto.plus`. `-F` is a different thing again: it sends `multipart/form-data`.

## Reading it in Node.js

A raw body is just a string. Parse it with URLSearchParams:

```js
const body = "email=dev%2Bsignup%40mailto.plus&epin=";
Object.fromEntries(new URLSearchParams(body));
// { email: 'dev+signup@mailto.plus', epin: '' }
```

Express does the same with `express.urlencoded()`.

## A DELETE request with a form body

`temp-mail-plus-api` is an unofficial client for tempmail.plus. It is not affiliated with or endorsed by Temp Mail Plus.

tempmail.plus deletes a mail with a DELETE request whose body is form-encoded. The client builds it in [src/http.client.ts](https://github.com/halitsever/temp-mail-plus-api/blob/main/src/http.client.ts):

```ts
return this.axiosInstance.delete<T>(url, {
    data: new URLSearchParams(body).toString(),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }
})
```

Here is what reached a local test server when the client deleted mail 42 for `dev+signup@mailto.plus`:

```text
DELETE /api/mails/42
Content-Type: application/x-www-form-urlencoded; charset=UTF-8

email=dev%2Bsignup%40mailto.plus&epin=
```

Two details. A DELETE with a body is allowed, and the axios README lists DELETE among the methods where `data` is sent. And because the body goes through URLSearchParams, the plus sign is encoded as `%2B` and arrives intact, unlike in the client's inbox request, which the [encodeURIComponent post](/blog/encodeuricomponent) covers.

## Common mistakes

- Sending an object with axios without the Content-Type header and expecting a form. It arrives as JSON.
- Using `curl -d` with a value that contains `+`, `&` or a space. Use `--data-urlencode` for it.
- Setting the header by hand but sending `JSON.stringify(...)` as the body.
- Encoding values with `encodeURIComponent` and then passing them to URLSearchParams, which encodes them a second time.
- Building the body with string concatenation and forgetting that `&`, `=` and `+` inside a value must be encoded.

## FAQ

### What is application/x-www-form-urlencoded?

The content type for a request body made of key=value pairs joined by &, encoded the same way as a URL query string. It is the default encoding of an HTML form sent with method post.

### What does x-www-form-urlencoded look like?

Key and value pairs joined by &, with = between each key and value, for example field1=value1&field2=value2. Non-alphanumeric characters are percent-encoded and spaces become +.

### How do I convert JSON to x-www-form-urlencoded?

In JavaScript, `new URLSearchParams(object).toString()` does it for flat data. Lists and nested objects need a naming convention first, such as `tags[]=a` or `address[city]=Izmir`. The converter on this page writes all the common ones.

### When should I use multipart/form-data instead?

MDN says to use multipart/form-data when a form includes files or a lot of data, because percent-encoding makes the urlencoded format a poor fit for binary content.

### How do I send form-urlencoded data with axios?

Pass a URLSearchParams object as the data. A plain object is sent as JSON unless you also set the Content-Type header to application/x-www-form-urlencoded, in which case axios 1.x serializes it for you.

### How do I send x-www-form-urlencoded with curl?

curl -d sends the data as written with this content type. Use --data-urlencode for each value that contains spaces, &, + or @, so curl encodes it first.

## Related posts

- [Building and parsing query strings with URLSearchParams](/blog/urlsearchparams)
- [What encodeURIComponent escapes, and the bug it prevents](/blog/encodeuricomponent)
- [Setting a timeout in axios and handling the error](/blog/axios-timeout)
- [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)
- [422 error: see which field is wrong](/blog/422-error)
- [All posts](/blog/)
