---
title: '409 Error: What "Conflict" Means and How to Fix It'
titleTemplate: false
description: "A 409 error means your request clashes with something the server already has. What to do as a visitor, and how to find and fix the conflict in an API."
headline: "HTTP 409 Conflict: find what clashed, then fix it"
date: "2026-12-28"
keyword: "409 error"
faq: [{"q": "What does a 409 error mean?", "a": "The server understood your request but cannot carry it out, because it clashes with what is already there. A common case is an account name or email address that is taken."}, {"q": "How do I fix a 409 error?", "a": "Read the message under the code and remove the clash: pick another name, reload the page and make your change again, or delete the old item first. Sending the same request again gives the same answer."}, {"q": "Is a 409 error my fault or the server's?", "a": "Codes that start with 4 say that the request has to change. That can still be a fault of the app you use, for example when it sends a form twice."}, {"q": "Should I retry after a 409?", "a": "Not with the same request. Load the current state, apply your change to it and send that. Retrying as it is only helps when the service says that another operation is still running."}, {"q": "What is the difference between 409 and 412?", "a": "412 Precondition Failed answers a condition that you sent in a header such as If-Match. 409 is for a clash that the server found by itself."}, {"q": "What is the difference between 409 and 422?", "a": "409 says that the request is fine but clashes with what is stored. 422 says that the content itself cannot be processed, for example an email address without a domain."}]
---

# HTTP 409 Conflict: find what clashed, then fix it

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-28">28 December 2026</time></p>

<p class="lead">A 409 error means that the server understood you, but your request clashes with something it already has. The email address is taken, someone else saved the file first, or the name is in use. Sending the same request again gives the same answer. Something has to change first.</p>

## You saw it on a website or in an app

1. Read the text next to the code. It often names the clash, such as "already exists".
2. If you were signing up, try to log in or reset your password. You may have an account already, for example because the form was sent twice.
3. If you were saving something, copy your text, reload the page and make the change again. Someone else, or your other tab, may have saved in between.
4. If you were uploading or renaming, use another name or delete the old file first.
5. If a site shows it before you did anything, the fault is probably on their side. Cloudflare, for example, [answers with 409](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/4xx-client-error/error-409/) when it can't look up the site's address, its error 1001. Only the owner can fix that.

## The common conflicts, and what removes each one

| What clashed | What to do |
| --- | --- |
| Email, user name or slug is taken | Use another one, or update the existing record |
| Somebody saved a newer version | Load it, apply your change to it, save again |
| A name is still in use | Remove or rename the old item |
| The item is still needed by another | Remove what depends on it first |
| The same job is already running | Wait for it to end, then try again |

The [HTTP standard](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.10) keeps 409 for cases that you may be able to solve yourself. It asks the server to say enough for you to recognise the cause, so look at the response body before anything else.

## A real one: Docker

Create two containers with the same name and Docker's API answers the second request with 409:

> Conflict. The container name "/web" is already in use by container "8326c78e291c…". You have to remove (or rename) that container to be able to reuse that name.

On the command line you see only this message, without the number. The way out is in the text: `docker rm web`, or `docker rename web old-web`.

GitHub's API uses the code too. It [answers 409](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request) when you ask it to merge a pull request at one commit and somebody has pushed another since.

## See the message in your own code

Many tools hide the body, which is the useful part. We asked the same local server for an account that already existed:

| Tool | What it shows by itself |
| --- | --- |
| `curl` | The body, but not the code. The exit code is 0 |
| `curl -f` | `The requested URL returned error: 409`, without the body. Exit code 22 |
| `fetch` | No error at all. Check `response.ok` |
| axios | `Request failed with status code 409`. The body is in `error.response.data` |
| Python `urllib` | `HTTP Error 409: Conflict`. Read the body with `error.read()` |

With curl, `-i` shows both the code and the body. With axios, handle the conflict and let every other error through:

```js
try {
  await axios.post("/users", { email });
} catch (error) {
  if (error.response?.status !== 409) throw error;
  console.log(error.response.data); // { error: "email_taken", ... }
}
```

## Fix a lost update

Two people open version 1 of a document. The first one saves, and the server moves to version 2. The second one still sends version 1:

```text
A saves on top of version 1   200  { "v": 2, "text": "A" }
B saves on top of version 1   409  { "error": "version_conflict", "yours": 1, "current": 2 }
B loads version 2 and saves   200  { "v": 3, "text": "B" }
```

Without the version check, B would have wiped out A's text and nobody would have noticed. The fix is the third line: load, apply the change again, save. Don't just copy the new version number into the old request, because that wipes out A's text after all.

```js
async function saveWithRetry(url, change, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const { data: current } = await axios.get(url);
    try {
      return await axios.put(url, { ...change(current), v: current.v });
    } catch (error) {
      if (error.response?.status !== 409 || i === tries - 1) throw error;
    }
  }
}
```

`change` gets the newest document each time and returns the new one. That works for "add a tag" or "raise the counter". When two people rewrote the same sentence, show both versions and let a person choose.

## A 409 after a timeout

A sign-up request can reach the server while the answer gets lost. The app sends it again and gets 409, although the account was created. To the user it looks like a failure.

Give each attempt a key of its own and send the same key when you repeat it. A server that supports this returns the first answer again. Ours did, with 201 both times and one account:

```js
const key = crypto.randomUUID();
const signUp = () => axios.post("/users", { email }, { headers: { "Idempotency-Key": key } });
```

The server has to support such a key, so check the documentation of the API. Without it, look up the record after a 409 before you report an error. Setting a [timeout in axios](/blog/axios-timeout) makes this case more likely, not less, because the client gives up while the server may still be working.

## Tests that pass once and then fail with 409

A test signs up `test@example.com`. The first run works. From the second run on, the address is taken. Either delete the account after each run, or use a new address every time:

```js
const email = `signup-${crypto.randomUUID()}@example.com`;
```

If the test also has to read the confirmation mail, the address needs a real inbox. The guide on [testing a signup email flow](/blog/test-signup-email-flow) does that with a fresh disposable address for each run.

## Which code should your own API send?

| Case | Code |
| --- | --- |
| The value is well formed, but taken | 409 |
| The version in the request is old | 409 |
| The `If-Match` header doesn't fit | 412 |
| The value itself is not valid | 400 or 422 |
| Too many requests | 429 |

Send a short fixed name for the conflict with it, like `email_taken`, so that a program can react without reading a sentence. On a public sign-up form, think twice: "this email already exists" tells a stranger who has an account with you.

## FAQ

### What does a 409 error mean?

The server understood your request but cannot carry it out, because it clashes with what is already there. A common case is an account name or email address that is taken.

### How do I fix a 409 error?

Read the message under the code and remove the clash: pick another name, reload the page and make your change again, or delete the old item first. Sending the same request again gives the same answer.

### Is a 409 error my fault or the server's?

Codes that start with 4 say that the request has to change. That can still be a fault of the app you use, for example when it sends a form twice.

### Should I retry after a 409?

Not with the same request. Load the current state, apply your change to it and send that. Retrying as it is only helps when the service says that another operation is still running.

### What is the difference between 409 and 412?

412 Precondition Failed answers a condition that you sent in a header such as If-Match. 409 is for a clash that the server found by itself.

### What is the difference between 409 and 422?

409 says that the request is fine but clashes with what is stored. 422 says that the content itself cannot be processed, for example an email address without a domain.

## Related posts

- [HTTP 401 Unauthorized: find the reason and fix it](/blog/401-error)
- [Setting a timeout in axios and handling the error](/blog/axios-timeout)
- [Test a signup email flow end to end](/blog/test-signup-email-flow)
- [application/x-www-form-urlencoded converter and examples](/blog/x-www-form-urlencoded)
- [422 error: see which field is wrong](/blog/422-error)
- [All posts](/blog/)
