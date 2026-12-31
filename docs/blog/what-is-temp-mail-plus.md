---
title: "Temp Mail Plus (tempmail.plus): PIN Code, Domains, Lifetime"
titleTemplate: false
description: "How tempmail.plus works: set a PIN code, which domains such as mailto.plus belong to it, when mail is deleted, and what its secret address is for."
headline: "Temp Mail Plus explained: the service and its web API"
date: "2026-11-28"
updated: "2026-12-31"
keyword: "temp mail plus"
faq: [{"q": "How do I set a PIN code on tempmail.plus?", "a": "Open Settings on tempmail.plus, type a PIN under Set PIN-code and press Save. The site then asks for it whenever someone opens that inbox."}, {"q": "Is mailto.plus a temp mail domain?", "a": "Yes. mailto.plus is one of the eight domains of tempmail.plus, a disposable email service."}, {"q": "Is Temp Mail Plus free?", "a": "Its home page describes the service as free of charge. This project's client is a separate, MIT licensed package."}, {"q": "Does Temp Mail Plus have an official API?", "a": "Its site does not mention one. This project calls the web API the site uses, unofficially and without any affiliation."}, {"q": "How long does a Temp Mail Plus mailbox last?", "a": "You choose 10 minutes, 60 minutes, 2 days or 7 days in the settings, and messages are deleted after that. An inbox with a PIN is deleted after 7 days without use."}]
---

# Temp Mail Plus explained: the service and its web API

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2026-12-31">31 December 2026</time></p>

<p class="lead">Temp Mail Plus is a free disposable email service at tempmail.plus. This page explains its PIN code, its domains such as mailto.plus, when mail is deleted, and how this project's unofficial Node.js client reads an inbox. It is written by the client's author, who has no connection to Temp Mail Plus.</p>

`temp-mail-plus-api` is an unofficial client for tempmail.plus. It is not affiliated with or endorsed by Temp Mail Plus. Everything about the service below comes from the [tempmail.plus](https://tempmail.plus/en/) home page as it read on 31 December 2026. Anything the site does not say is marked as unknown.

## Set a PIN code

Without a PIN, anyone who types your address into the site sees your mail. To close the inbox:

1. Open [tempmail.plus](https://tempmail.plus/en/) and pick your address.
2. Open **Settings**.
3. Type a PIN under **Set PIN-code** and press **Save**. The site may ask you to confirm that you are not a robot.

From then on the site says "Inbox is protected by a PIN-code" and asks for it. Two things to know first:

- **It has an end date.** If you do not use an inbox with a PIN for 7 days, its settings and all its messages are deleted.
- **There is no reset on the page.** We found no "forgot my PIN" option, and there is no account that could prove the inbox is yours. Write the PIN down.

If you see the PIN question on an address you never protected, someone else picked the same name first. Choose another one.

## mailto.plus and the other domains

An address that ends in one of these eight domains is a tempmail.plus inbox:

- `mailto.plus`, the one the site offers first
- `fexpost.com`
- `fexbox.org`
- `mailbox.in.ua`
- `rover.info`
- `fextemp.com`
- `any.pink`
- `merepost.com`

All eight deliver to the same mail server, `mx.fex.plus`, when we looked them up on 31 December 2026. So if people sign up on your site with a `mailto.plus` address, it is a throwaway inbox that others may be able to open.

This project's client exports the same list as `TEMP_MAIL_DOMAINS`.

## When mail is deleted

In **Settings** you choose 10 minutes, 60 minutes, 2 days or 7 days. The site says messages are deleted automatically after that time. You can also delete single mails, or destroy the whole inbox at once.

## What the secret address is for

Settings also show a **secret address**. Mail sent to it lands in your normal inbox, but the sender does not learn the inbox's real name. That matters because the real name is all it takes to open an inbox without a PIN. Give the secret address to websites and keep the main one to yourself.

## Can you send mail?

Only inside the service. The **Compose** tab has a form with attachments, but its address field says "local recipients only". It does not write to Gmail or Outlook addresses.

## Sites and apps with a similar name

"Temp Mail Plus" is also the name of an app on Google Play, and there are websites with nearly the same address, such as `temp-mail.plus` with a hyphen. This page is about `tempmail.plus`, without one. An address or a PIN from one of them does not have to work on another, so check the address bar if your inbox seems to be gone.

The tempmail.plus home page mentions no API, no paid plan and no app.

## How the unofficial client reads it

The client calls the web API at `https://tempmail.plus/api` that the site itself uses ([src/http.client.ts](https://github.com/halitsever/temp-mail-plus-api/blob/main/src/http.client.ts)). It needs no key or account:

```js
import TempMail from "temp-mail-plus-api";

const { email } = TempMail.generateEmail("halit", "rover.info");
const tempMail = new TempMail(email);

const inbox = await tempMail.fetchInbox();          // GET /mails?email=...
const mail = await tempMail.fetchMailById(inbox.mail_list[0].mail_id);
await tempMail.deleteMailById(mail.mail_id);        // DELETE /mails/<id>
```

`deleteMailById` takes an optional second argument, `epin`, which is sent to the service as a form field of that name. `fetchInbox` sends no PIN, so use the client with inboxes that have none. It does not set a PIN or a mailbox lifetime, does not send mail and does not download attachment files. Those are features of the website only. The [API reference](/reference/api) lists exactly what each method returns.

## What to keep in mind

- **It is not an official API.** Temp Mail Plus does not publish or support it. A change on their side can break the client.
- **Inboxes are public unless protected.** Treat everything sent to them as readable by others.
- **Use the real site for anything manual.** Go to [tempmail.plus](https://tempmail.plus/en/) to read mail by hand, set a PIN or choose a lifetime.

For a comparison with the official API sold by a different service, read [temp-mail.org API compared with the Temp Mail Plus client](/blog/temp-mail-org-api).

## FAQ

### How do I set a PIN code on tempmail.plus?

Open Settings on tempmail.plus, type a PIN under Set PIN-code and press Save. The site then asks for it whenever someone opens that inbox.

### Is mailto.plus a temp mail domain?

Yes. mailto.plus is one of the eight domains of tempmail.plus, a disposable email service.

### Is Temp Mail Plus free?

Its home page describes the service as free of charge. This project's client is a separate, MIT licensed package.

### Does Temp Mail Plus have an official API?

Its site does not mention one. This project calls the web API the site uses, unofficially and without any affiliation.

### How long does a Temp Mail Plus mailbox last?

You choose 10 minutes, 60 minutes, 2 days or 7 days in the settings, and messages are deleted after that. An inbox with a PIN is deleted after 7 days without use.

## Related posts

- [Gmail temp mail: plus aliases, dots or a separate inbox](/blog/gmail-temp-mail)
- [How free disposable email services work](/blog/free-disposable-email)
- [temp-mail.org API compared with the Temp Mail Plus client](/blog/temp-mail-org-api)
- [What encodeURIComponent escapes, and the bug it prevents](/blog/encodeuricomponent)
- [All posts](/blog/)
