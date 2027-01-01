---
title: "temp-mail.org API: Build the Request and Its MD5 Hash"
titleTemplate: false
description: "Type an address and get its MD5 hash and a ready request for the temp-mail.org API in curl, Node.js or Python. With plans, endpoints and common errors."
headline: "How to call the temp-mail.org API"
date: "2026-11-28"
updated: "2027-01-01"
keyword: "temp-mail.org api"
faq: [{"q": "Does the temp-mail.org API need a key?", "a": "Yes, a RapidAPI key with every request, also on the $0 plan. Without one the API answers 401 with the message Invalid API key."}, {"q": "Why does the temp-mail.org API need an MD5 hash?", "a": "It looks up the inbox by the MD5 hash of the address, not by the address itself. One wrong or extra character, such as a space or a capital letter, gives a different hash and so a different, empty inbox."}, {"q": "Is the temp-mail.org API free?", "a": "There is a $0 plan next to plans for $19, $59 and $99. The listing names a limit of 30 requests per second. RapidAPI shows the quota of each plan."}, {"q": "Is temp-mail.org the same as tempmail.plus?", "a": "No. They are separate services with different domains. temp-mail.org offers an API through RapidAPI; tempmail.plus publishes no API."}]
---

# How to call the temp-mail.org API

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">The temp-mail.org API runs on RapidAPI. You need a RapidAPI key and the MD5 hash of the address whose mail you want to read. Type the address, and you get both the hash and the finished request.</p>

<InboxRequest />

This project belongs neither to temp-mail.org nor to RapidAPI. We checked the hash against Node.js and the address of the API without a key. We have no paid plan and didn't read a real inbox with it.

## Three steps to the first mail

1. **Get a key.** Sign up at RapidAPI and subscribe to [Temp Mail by Privatix](https://rapidapi.com/Privatix/api/temp-mail). The BASIC plan costs $0. Other listings there have similar names, so check for Privatix as the creator.
2. **Ask for the domains.** An address only works on a domain of the service, and the list changes. This request returns it:

   ```sh
   curl "https://privatix-temp-mail-v1.p.rapidapi.com/request/domains/" \
     -H "X-RapidAPI-Host: privatix-temp-mail-v1.p.rapidapi.com" \
     -H "X-RapidAPI-Key: $RAPIDAPI_KEY"
   ```

3. **Make up an address and use it.** Any name in front of the domain is fine, you don't have to register it. Send your test mail there, then run the request from above.

## The endpoints

All of them are GET requests, deleting too.

| Listing | What you need |
| --- | --- |
| Domains list | Nothing |
| Get emails | MD5 hash of the address |
| Get one message | ID of the mail |
| Source message | ID of the mail |
| Get message attachments | ID of the mail |
| Delete message | ID of the mail |

The listing also has calls for single attachments. The answer is JSON. For XML, put `/format/xml/` at the end of the request.

## Plans

| Plan | Price on RapidAPI |
| --- | --- |
| BASIC | $0 |
| PRO | $19 |
| ULTRA | $59 |
| MEGA | $99 |

That is what the [listing](https://rapidapi.com/Privatix/api/temp-mail) showed on 1 January 2027, with a limit of 30 requests per second. Look at the monthly quota of your plan there before you put it into a test suite.

## When it doesn't work

- **401, Invalid API key.** The key is missing or wrong. In the examples it comes from the variable `RAPIDAPI_KEY`, so set that first.
- **429, Too many requests.** You asked too often. Wait a few seconds between two looks at the inbox.
- **There are no emails yet.** The request worked, but the inbox is empty. Either the mail is still on its way, or the hash belongs to another address. Spaces and capital letters change it.
- **The code breaks on an empty inbox.** With mail you get a list, without mail an object with `error` in it. Check for the list first, as the examples do.

## The same job with tempmail.plus

| | temp-mail.org API | tempmail.plus via this client |
| --- | --- | --- |
| Official | Yes, published by the provider | No, unofficial |
| Key | RapidAPI key | None |
| Cost | Plans from $0 on RapidAPI | Free, MIT licensed package |
| Inbox lookup | MD5 hash of the address | The address itself |
| Formats | JSON, XML and more | JSON |
| Attachments | Listing has attachment calls | Name, size and type only |
| Support | Provider feedback form | GitHub issues on this project |
| Can break without notice | Covered by the provider's terms | Yes, when the site changes |

This is the unofficial client this site is about. It reads the web API of tempmail.plus, a different service:

```js
import TempMail from "temp-mail-plus-api";

const tempMail = new TempMail("halit@rover.info");
const inbox = await tempMail.fetchInbox();
if (inbox.success) console.log(inbox.count, inbox.mail_list);
```

Take temp-mail.org if you need a provider that stands behind its API and answers questions. Take tempmail.plus for a few tests or a script, when you don't want an account. Nobody promises that its web API stays as it is, so a change on their side can break your calls. The [getting started guide](/guide/getting-started) covers the client in full.

## FAQ

### Does the temp-mail.org API need a key?

Yes, a RapidAPI key with every request, also on the $0 plan. Without one the API answers 401 with the message Invalid API key.

### Why does the temp-mail.org API need an MD5 hash?

It looks up the inbox by the MD5 hash of the address, not by the address itself. One wrong or extra character, such as a space or a capital letter, gives a different hash and so a different, empty inbox.

### Is the temp-mail.org API free?

There is a $0 plan next to plans for $19, $59 and $99. The listing names a limit of 30 requests per second. RapidAPI shows the quota of each plan.

### Is temp-mail.org the same as tempmail.plus?

No. They are separate services with different domains. temp-mail.org offers an API through RapidAPI; tempmail.plus publishes no API.

## Related posts

- [Mailinator alternatives for testing signup emails](/blog/mailinator-alternatives)
- [Temp Mail Plus explained: the service and its web API](/blog/what-is-temp-mail-plus)
- [Calling the Temp Mail Plus endpoints from Python and Node.js](/blog/temp-mail-api-python)
- [All posts](/blog/)
