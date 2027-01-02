---
title: "Temporary Email API for Node.js: Read an Inbox in Code"
titleTemplate: false
description: "Make a temporary email address in Node.js, wait for the mail and read it, with one script to copy. No key needed. Plus four other free APIs compared."
faq: [{"q": "Is there a free temporary email API?", "a": "Yes. tempmail.plus and Mail.tm need no key. Mailsac and MailSlurp give you a free key with a monthly limit, and Maildrop has a free GraphQL API."}, {"q": "Do I need an API key?", "a": "Not for tempmail.plus. You make up an address on one of its domains and read the inbox. That also means anyone who knows the address can read it. The website can lock an inbox with a PIN, but this client can't send one."}, {"q": "How do I wait for the mail to arrive?", "a": "Ask for the inbox every few seconds and stop after a minute. The service has no push message, so the script on this page does it with a loop."}]
---

# Temporary email API quick start

With `temp-mail-plus-api` you make a throwaway address in Node.js and read its mail from code. You need no key and no account. It is an unofficial client for tempmail.plus and not affiliated with Temp Mail Plus.

## The whole thing in one script

Save this as `inbox.mjs`. It makes an address, waits up to a minute for a mail and prints it.

```js
import TempMail from "temp-mail-plus-api";

const { email } = TempMail.generateEmail();
const tempMail = new TempMail(email);
console.log("Send a mail to", email);

for (let i = 0; i < 20; i++) {
  const inbox = await tempMail.fetchInbox();
  const first = inbox.mail_list?.[0];

  if (first) {
    const mail = await tempMail.fetchMailById(first.mail_id);
    console.log(mail.subject, mail.text);
    break;
  }
  await new Promise((done) => setTimeout(done, 3000));
}
```

```bash
npm install temp-mail-plus-api
node inbox.mjs
```

The rest of this page goes through it step by step. For a code from a signup mail in an automated test, go to [email testing](/guide/email-testing).

## Is this the right API for you?

It fits small scripts and tests where anyone may read the mail. For other needs, one of these free APIs is the better choice:

| API | Choose it when |
| --- | --- |
| [Mail.tm](https://docs.mail.tm/) | The inbox needs a password. No key, 8 requests a second |
| [Mailsac](https://mailsac.com/pricing) | You want an official service with a key. 1,500 operations a month |
| [MailSlurp](https://www.mailslurp.com/pricing/) | You want ready-made SDKs. 250 emails a month |
| [Maildrop](https://docs.maildrop.cc/) | You prefer GraphQL and can wait for the first mail |

Limits read on each vendor's site on 30 December 2026. For the paid API of the similarly named temp-mail.org, see [how its requests work](/blog/temp-mail-org-api).

## Install

```bash
npm install temp-mail-plus-api
```

The package ships its own TypeScript definitions. Its only runtime dependency is `axios`.

## Import the client

The package is CommonJS and works with both module systems.

```js
// ES modules and TypeScript
import TempMail from "temp-mail-plus-api";
```

```js
// CommonJS
const TempMail = require("temp-mail-plus-api");
```

## Generate an address

`generateEmail` is a static method. It builds the address locally and sends no request.

```js
// random username, random domain
const { email, username, domain } = TempMail.generateEmail();

// your username, random domain
const a = TempMail.generateEmail("halit");

// your username and one of the supported domains
const b = TempMail.generateEmail("halit", "fexpost.com");
```

A random username is 8 characters from `a-z` and `0-9`. The domain comes from the [supported domains list](/guide/faq#which-domains-can-i-use).

You do not have to generate anything. Any address on a supported domain works, so you can also write one by hand.

## Read the inbox

Create a client for the address, then ask for the inbox.

```js
const tempMail = new TempMail(email);
const inbox = await tempMail.fetchInbox();

if (inbox.success) {
  for (const item of inbox.mail_list ?? []) {
    console.log(item.mail_id, item.from_mail, item.subject);
  }
}
```

`fetchInbox` returns a summary of each mail. To read the body you need the `mail_id` from that summary.

## Open one mail

```js
const mail = await tempMail.fetchMailById(32944585);

if (mail.success) {
  console.log(mail.subject);
  console.log(mail.text);
}
```

The full mail carries `text` and `html` bodies and a list of attachments with a name, size and type for each.

## Delete a mail

```js
const deleted = await tempMail.deleteMailById(32944585);
console.log(deleted.success);
```

## Check for failures

The three request methods do not throw. A failed request resolves to an object with `success: false` and an `error` message, so check `success` before you read anything else.

```js
const inbox = await tempMail.fetchInbox();

if (!inbox.success) {
  console.warn("Inbox request failed:", inbox.error);
}
```

The client does not log failed requests, so the message is only in `error`. The constructor and `setEmail` are the only calls that throw, and only when the address has no `@`.

## Set a timeout

Requests time out after 10 seconds by default, where plain axios would wait forever ([axios default timeout](/blog/axios-timeout)). Pass your own value in milliseconds as the second constructor argument.

```js
const tempMail = new TempMail("halit@rover.info", { timeout: 5000 });
```

## Switch to another address

One client can move between inboxes.

```js
tempMail.setEmail("someone@mailto.plus");
```

## Questions

### Is there a free temporary email API?

Yes. tempmail.plus and Mail.tm need no key. Mailsac and MailSlurp give you a free key with a monthly limit, and Maildrop has a free GraphQL API.

### Do I need an API key?

Not for tempmail.plus. You make up an address on one of its domains and read the inbox. That also means anyone who knows the address can read it. The website can lock an inbox with a PIN, but this client can't send one.

### How do I wait for the mail to arrive?

Ask for the inbox every few seconds and stop after a minute. The service has no push message, so the script on this page does it with a loop.

## Next steps

- The [API reference](/reference/api) lists every method with its return shape.
- The [email testing guide](/guide/email-testing) shows how to wait for a signup or OTP mail in an automated test.
- The [FAQ](/guide/faq) covers the limits of an unofficial client.
