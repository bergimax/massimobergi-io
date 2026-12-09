import type { PrivacyContent } from '../types';
import { site } from '../site';
import { chrome } from './chrome';

// English privacy policy: a block-by-block mirror of the Italian policy (src/content/it/privacy.ts),
// with the same sections, paragraphs, list items and links. AI-drafted, not legally reviewed: approved by the
// maintainer on 2026-12-06 together with the Italian text, who waived the professional check
// (D-020, D-040, task 008). If the Italian text changes, this file is re-synced
// in the same task. It adds nothing the Italian text does not say: no article numbers, no
// "compliant", no country after the town, no statement about which version prevails.
// Tone D-035: first person singular, a direct "you", British spelling.

const phone = { text: site.phone, href: site.phoneHref };
const pec = { text: site.pec, href: `mailto:${site.pec}` };
const mail = { text: site.email, href: `mailto:${site.email}` };

export const privacy: PrivacyContent = {
  lang: 'en',
  chrome,
  meta: {
    title: 'Privacy policy — Massimo Bergi',
    description:
      'How I handle your data: who the data controller is, what the form collects, no cookies, form requests kept for 12 months and your rights.',
    ogLocale: 'en_GB',
  },
  intro: {
    id: 'privacy',
    title: 'Privacy policy',
    text: 'On this page I explain what personal data I collect when you visit the site or write to me through the contact form, why I use it, how long I keep it and how you can exercise your rights. The data controller, that is the person who decides how and why your data is used, is me: Massimo Bergi. In short: through the form I only ask for the data I need to reply to you, I do not use cookies and I do not sell data. I keep form requests and emails you write to me directly for 12 months from the last contact, unless they become an engagement (work I do for you).',
  },
  sections: [
    {
      id: 'controller',
      title: 'Who is the data controller',
      blocks: [
        {
          type: 'p',
          parts: [
            'The data controller, that is the person who decides how and why your personal data is used, is me: Massimo Bergi, freelance IT and AI consultant in Lumezzane (province of Brescia, Italy). You can write to me at ',
            mail,
            ', call me on ',
            phone,
            ' or use the PEC ',
            pec,
            '.',
          ],
        },
      ],
    },
    {
      id: 'contact-form',
      title: 'The contact form',
      blocks: [
        { type: 'h3', text: 'What data I collect' },
        { type: 'p', parts: ['When you write to me through the form I receive this data:'] },
        {
          type: 'ul',
          items: [
            ['name;'],
            ['email;'],
            ['organisation, only if you want to give it (it is optional);'],
            ['phone, only if you want to give it (it is optional);'],
            ['type of request (AI, IT consulting, development, training, other);'],
            ['your message.'],
          ],
        },
        {
          type: 'p',
          parts: ['I also record your confirmation of consent, with the date and time.'],
        },
        {
          type: 'p',
          parts: [
            'To protect the form from spam there is a decoy field that people cannot see (a honeypot) and a limit on requests per IP address (the address your device uses to connect to the internet).',
            ' For the limit I do not keep your IP address as it is: I only store a coded version of it (a salted hash, which cannot be turned back into the address) together with the time of the request, and I delete it after 24 hours.',
          ],
        },
        {
          type: 'p',
          parts: [
            'Giving the data is optional, but without your name, email and message I cannot reply to you.',
          ],
        },
        { type: 'h3', text: 'Why I use it and on what basis' },
        {
          type: 'p',
          parts: [
            'I use this data only to read your request and reply to you, including with a proposal or a quote if you ask me for one.',
          ],
        },
        {
          type: 'p',
          parts: [
            'The legal basis, that is the reason that makes it lawful for me to use your data, is twofold. On one side there is your consent, which you give by ticking the box in the form. On the other there are the steps you ask me to take before a possible engagement, such as a quote.',
          ],
        },
        {
          type: 'p',
          parts: [
            'You can withdraw your consent at any time by writing to me: processing already carried out remains valid.',
          ],
        },
        {
          type: 'p',
          parts: [
            'I do not use the data for other purposes, I do not sell it, I do no profiling (that is, I do not classify you by your behaviour) and I make no automated decisions.',
          ],
        },
        {
          type: 'p',
          parts: ['In the message, do not write sensitive data, for example about health, or data about other people.'],
        },
      ],
    },
    {
      id: 'cookies-and-statistics',
      title: 'Cookies and site statistics',
      blocks: [
        {
          type: 'p',
          parts: ['This site does not use cookies, so there is no banner for you to accept.'],
        },
        {
          type: 'p',
          parts: [
            "To understand which pages are useful I use Umami, a statistics program that I run myself on my own server, at the address stats.massimobergi.io. Visit data is not sent to third-party statistics services: it stays on my server, hosted by Hostinger. I have turned off the sending of usage data to Umami's developers.",
          ],
        },
        {
          type: 'p',
          parts: [
            'Umami records visit data such as the page viewed, the site you come from, the type of browser, the operating system and the device, the screen size, the language and where you come from (country, region and city). It does not keep your IP address: it uses it only at the moment of the visit to work out the location. I do not use this data to identify you and I do not link it to the form data. If \"Do Not Track\" is turned on in your browser, the visit is not recorded. I have not set a time limit for the statistics: they stay until I decide to delete them.',
          ],
        },
        {
          type: 'p',
          parts: ['The legal basis is my interest in understanding how the site is used.'],
        },
      ],
    },
    {
      id: 'technical-data',
      title: 'Technical server data',
      blocks: [
        {
          type: 'p',
          parts: [
            'The web server does not keep a log of every visit. If something goes wrong, for example an error, some technical data such as the IP address, the date and time and the page requested ends up in the system log of the server. I use it only to keep the site running and to protect it from abuse, and the system deletes it by itself after 7 days. The program that receives the form does not write your message or your personal data in its logs.',
          ],
        },
      ],
    },
    {
      id: 'recipients',
      title: 'Who receives your data',
      blocks: [
        {
          type: 'p',
          parts: ['To run the site I rely on two providers:'],
        },
        {
          type: 'ul',
          items: [
            ['Hostinger hosts the server where the site, the form and the statistics run.'],
            [
              'Google, through the Gmail service, brings your request to my mailbox and keeps the emails we exchange.',
            ],
          ],
        },
        {
          type: 'p',
          parts: ['I do not disclose your data to anyone else.'],
        },
        {
          type: 'p',
          parts: [
            'Google is based in the United States. How it handles data is governed by its terms and by the safeguards it applies to transfers of data outside the EU (the Union of countries that Italy belongs to).',
          ],
        },
        {
          type: 'p',
          parts: ['If the law requires it, data may be disclosed to the competent authorities.'],
        },
      ],
    },
    {
      id: 'retention',
      title: 'How long I keep your data',
      blocks: [
        {
          type: 'p',
          parts: [
            "I keep form requests and my replies for 12 months from the last contact, then I delete them from the site's database and from my mailbox. I also keep emails you send directly to my public address for 12 months from the last contact, then I delete them from my mailbox. The copies that Google keeps of the mailbox follow its own rules.",
          ],
        },
        {
          type: 'p',
          parts: [
            'If the request becomes an engagement, that is, work I do for you, I keep the documents for as long as contractual and accounting obligations require.',
          ],
        },
        {
          type: 'p',
          parts: [
            'The server provider makes backup copies (snapshots, that is full copies of the server at a given moment). They may also contain this data, and the provider overwrites them on its own schedule. For this reason even deleted data only leaves the copies when they are overwritten.',
          ],
        },
      ],
    },
    {
      id: 'your-rights',
      title: 'Your rights',
      blocks: [
        {
          type: 'p',
          parts: [
            'Under the GDPR (General Data Protection Regulation), the EU regulation on personal data protection, you can ask me at any time to:',
          ],
        },
        {
          type: 'ul',
          items: [
            ['access your data and get a copy of it;'],
            ['correct it if it is wrong;'],
            ['delete it;'],
            ['restrict how I use it;'],
            ['receive it in a commonly used format so that you can give it to someone else (portability);'],
            ['object to the processing;'],
            ['withdraw the consent you have given.'],
          ],
        },
      ],
    },
    {
      id: 'contact-and-complaints',
      title: 'How to contact me and how to make a complaint',
      blocks: [
        {
          type: 'p',
          parts: ['To exercise your rights write to me at ', mail, ': I will reply within one month at the latest.'],
        },
        {
          type: 'p',
          parts: [
            'If you think I have not handled your data properly, you can lodge a complaint with the ',
            {
              text: 'Garante per la protezione dei dati personali',
              href: 'https://www.garanteprivacy.it',
              external: true,
            },
            ', the Italian authority that deals with data protection.',
          ],
        },
      ],
    },
    {
      id: 'other-information',
      title: 'Other information',
      blocks: [
        {
          type: 'p',
          parts: [
            'The site is meant for companies, schools and adults: I do not knowingly collect data about minors. I only contact you again to answer your request.',
          ],
        },
      ],
    },
    {
      id: 'updates',
      title: 'Updates',
      blocks: [
        {
          type: 'p',
          parts: ['If the way I handle data changes, I update this page and the date.'],
        },
      ],
      // Draft date, equal to the Italian one. Release/Ops sets the final date in both files on the
      // day the maintainer approves the text (P8, G6).
      updated: { label: 'Last updated', date: '2026-12-06' },
    },
  ],
};
