/** Test inboxes by need. Limits were read on each vendor's own site on 30 December 2026. */
export interface Pick { name: string, url: string, why: string }
export interface Need { id: string, label: string, picks: Pick[], note?: string }

export const NEEDS: Need[] = [
  {
    id: 'quick',
    label: 'A quick address in the browser',
    picks: [
      { name: 'YOPmail', url: 'https://yopmail.com/en/', why: 'Any name works. Messages stay for eight days.' },
      { name: 'Guerrilla Mail', url: 'https://www.guerrillamail.com/', why: 'You get a random address. Mail stays for one hour.' },
      { name: 'Maildrop', url: 'https://maildrop.cc/', why: 'Any name works. 10 messages per inbox, no attachments, cleared after 24 hours without mail.' },
    ],
    note: 'Anyone who knows or guesses the inbox name can read it. Use a long random name.',
  },
  {
    id: 'private',
    label: 'An inbox others can’t open',
    picks: [
      { name: 'Mail.tm', url: 'https://docs.mail.tm/', why: 'Free. Every address has its own password.' },
      { name: 'Mailsac', url: 'https://mailsac.com/pricing', why: 'One private address with a free account.' },
      { name: 'Mailinator Verified Pro', url: 'https://www.mailinator.com/verified-pro/', why: 'Free after verification, for one person, with a private domain and 60 reads a day.' },
      { name: 'tempmail.plus', url: 'https://tempmail.plus/en/', why: 'Free. You can put a PIN on the inbox.' },
    ],
  },
  {
    id: 'api',
    label: 'A free API for tests',
    picks: [
      { name: 'Mail.tm', url: 'https://docs.mail.tm/', why: 'No key. 8 requests a second per IP address.' },
      { name: 'MailSlurp', url: 'https://www.mailslurp.com/pricing/', why: 'Free plan with 250 emails and 100 new inboxes a month, plus SDKs.' },
      { name: 'Mailsac', url: 'https://mailsac.com/pricing', why: 'Free API key with 1,500 operations a month. One test takes about three.' },
      { name: 'Maildrop', url: 'https://docs.maildrop.cc/', why: 'Free GraphQL API. The first mail from a new server can take 15 minutes.' },
    ],
  },
  {
    id: 'own',
    label: 'To catch mail my app sends',
    picks: [
      { name: 'Mailpit', url: 'https://mailpit.axllent.org/', why: 'Free and runs on your own machine, as one file or a Docker image.' },
      { name: 'Ethereal', url: 'https://ethereal.email/', why: 'Free hosted SMTP account, made in one line with Nodemailer.' },
      { name: 'Mailtrap Email Sandbox', url: 'https://mailtrap.io/pricing/', why: 'Free for 50 test emails a month.' },
    ],
    note: 'These never deliver to the real recipient.',
  },
  {
    id: 'team',
    label: 'A team plan for CI',
    picks: [
      { name: 'Mailosaur Core', url: 'https://mailosaur.com/pricing', why: 'From $50 a month, 5 seats.' },
      { name: 'Mailsac Business', url: 'https://mailsac.com/pricing', why: '$70 a month, 5 users, single sign-on.' },
      { name: 'Mailinator Business', url: 'https://www.mailinator.com/pricing/', why: '$79 a month, 5 seats, single sign-on.' },
    ],
    note: 'Prices are for yearly billing.',
  },
  {
    id: 'sms',
    label: 'SMS codes as well',
    picks: [
      { name: 'Mailosaur', url: 'https://mailosaur.com/pricing', why: 'SMS is an add-on from $37.50 a month on the Core plan, billed yearly.' },
      { name: 'MailSlurp', url: 'https://www.mailslurp.com/pricing/', why: 'Phone numbers cost extra on the paid plans.' },
      { name: 'Mailinator', url: 'https://www.mailinator.com/pricing/', why: 'On the Business plan and up. Numbers cost extra.' },
    ],
  },
]
