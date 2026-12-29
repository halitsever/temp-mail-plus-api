---
title: "422 Error: Paste the Answer and See Which Field Is Wrong"
titleTemplate: false
description: "A 422 error means the server read your data but refused a value in it. Paste the answer to see each field and what to send, or fix it as a visitor."
headline: "422 error: see which field is wrong"
date: "2026-12-28"
keyword: "422 error"
faq: [{"q": "What does error 422 mean?", "a": "The server understood your request but could not use what is in it. A field is missing, has the wrong type or breaks a rule. The code is called Unprocessable Content, before that Unprocessable Entity."}, {"q": "How do I fix a 422 error?", "a": "Read the body of the answer, which often names the field. Correct that value and send it again. The same request gives the same error."}, {"q": "What is the difference between 400 and 422?", "a": "With 400 the server could not read the request, for example because a bracket is missing in the JSON. With 422 it could read it, but a value is not acceptable. Many APIs send 400 for both."}, {"q": "Should I retry after a 422?", "a": "Not without a change. The server will refuse the same data again."}, {"q": "Is a 422 error the fault of the website?", "a": "It can be. If you filled in a form correctly and still see it, the app may send something else than you typed. Update the app or use the website instead."}, {"q": "What is Error 422 in Minecraft?", "a": "A horror story with a mod of that name. It has nothing to do with the HTTP code."}]
---

# 422 error: see which field is wrong

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-28">28 December 2026</time></p>

<p class="lead">A 422 error means that the server could read your request but refused something in it. A field is missing, a number came as text, or a value breaks a rule. The answer often says which one. Paste it here:</p>

<ErrorBody />

What you paste stays in your browser. The box reads the answers of FastAPI, Laravel, Rails, GitHub and other APIs that list their errors in a similar way. The tips are guesses from the wording, the documentation of the API has the last word.

## You saw it on a website or in an app

1. Go through the form again. Look for an empty field, a space at the end of your email address, or a date in another format.
2. Type the values yourself instead of using autofill.
3. Reload the page before you send it again. An old form can carry data that is no longer valid.
4. In an app, install the update, or try the same thing on the website. If an order or a login fails with 422 although all is correct, the app is sending something wrong, and only the company can fix that.

## See the answer in your own code

The body is the useful part, and many tools hide it. `curl -f` prints only the code, `fetch` does not raise an error at all, and axios keeps the body in `error.response.data`:

```js
const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(order),
});
if (response.status === 422) console.log(await response.json());
```

With curl, use `-i` and leave out `-f`:

```bash
curl -i https://api.example.com/orders \
  -H "Content-Type: application/json" \
  -d '{"item": "lamp", "stock": 10}'
```

## The usual reasons

| What happened | What to send |
| --- | --- |
| A field is missing or misspelled | The exact name, with the same capitals |
| `"10"` instead of `10` | The number without quotes |
| `31.12.2026` | `2026-12-31` |
| An option that isn't on the list | One of the allowed values |
| An id that no longer exists | Load the list again, use a current id |
| The value is taken | Another value. Some APIs send [409](/blog/409-error) for this |

## FastAPI: every field is "missing"

If FastAPI reports your fields as missing although you sent them, look at `loc`. It says where FastAPI looked:

- `["body", "price"]`: in the JSON body.
- `["query", "price"]`: in the address, after the question mark.
- `["path", "item_id"]`: in the address itself.

`query` for something that you sent as JSON means that the function has a plain parameter such as `price: float`. FastAPI takes those from the address. Put the fields into a Pydantic model and it reads the body.

"Input should be a valid dictionary" with `["body"]` means that the text did not arrive as JSON. Set `Content-Type: application/json`. In Python's `requests`, use `json=data`, not `data=data`.

## GitHub, Laravel and Rails

**GitHub** sends a short word for each field. `missing_field` means that you left it out, `already_exists` that the name is taken, and `custom` that the reason is in `message`. The [full list](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api#validation-failed) is short. A search with an empty `q` is an easy way to see one.

**Laravel** [answers with 422](https://laravel.com/docs/12.x/validation) only if the request asks for JSON. Without the header `Accept: application/json`, a failed check sends you back to the page before, which looks like a strange redirect in an API client.

**Rails** also shows 422 when the hidden token of a form is missing or too old. Reload the page and send the form again. If it happens to all visitors, check that the form has the token and that the cookie of the session arrives.

## 400, 409 or 422 in your own API

| Case | Code |
| --- | --- |
| The JSON is broken | 400 |
| The format is not supported, such as XML | 415 |
| The JSON is fine, a value is not | 422, or 400 if you use that everywhere |
| The value clashes with what is stored | 409 |

The [HTTP standard](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.21) describes 422 as a request with correct syntax that the server can't process. Whatever you choose, name every wrong field in one answer, so that nobody has to fix them one at a time.

## FAQ

### What does error 422 mean?

The server understood your request but could not use what is in it. A field is missing, has the wrong type or breaks a rule. The code is called Unprocessable Content, before that Unprocessable Entity.

### How do I fix a 422 error?

Read the body of the answer, which often names the field. Correct that value and send it again. The same request gives the same error.

### What is the difference between 400 and 422?

With 400 the server could not read the request, for example because a bracket is missing in the JSON. With 422 it could read it, but a value is not acceptable. Many APIs send 400 for both.

### Should I retry after a 422?

Not without a change. The server will refuse the same data again.

### Is a 422 error the fault of the website?

It can be. If you filled in a form correctly and still see it, the app may send something else than you typed. Update the app or use the website instead.

### What is Error 422 in Minecraft?

A horror story with a mod of that name. It has nothing to do with the HTTP code.

## Related posts

- [413 error: the upload is too large](/blog/413-error)
- [HTTP 409 Conflict: find what clashed, then fix it](/blog/409-error)
- [HTTP 401 Unauthorized: find the reason and fix it](/blog/401-error)
- [Email regex for JavaScript, with a checker](/blog/email-validation-javascript)
- [application/x-www-form-urlencoded converter and examples](/blog/x-www-form-urlencoded)
- [All posts](/blog/)
