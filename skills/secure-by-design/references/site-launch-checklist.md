# Launch checklist for a plain website

Copy the parts that apply into the project, for example as `docs/launch-checklist.md`, and fill in the
date and result. Each check works without a test system, a pipeline or a database. Only test your own
site.

`SITE` stands for the site's address.

## Page and hosting

| Check | How | Rules |
|---|---|---|
| HTTPS everywhere | `curl -sI http://SITE` redirects to `https://` | TR-07 |
| Security headers | `curl -sI https://SITE` shows `strict-transport-security`, `x-content-type-options`, `referrer-policy` and `content-security-policy` with `frame-ancestors`. Look at a missing page too. No inline scripts, or their hashes in the policy | TR-07, TR-08 |
| Missing page | `curl -sI https://SITE/no-such-page` says 404, and the page links home. If this replaces an old site, five old addresses redirect | RE-07 |
| Only the site is public | `/.git/config`, `/.env` and `/backup.zip` answer 404. Look through the publish folder once by eye. Preview addresses need a login or are off | WS-06 |
| No secrets | Search the publish folder and the page source for the mail key's first characters. `git log --all -- .env` shows nothing. Secret scanning is on at the code host | SI-01 |
| Packages | The code host's alerts are on, and the build tool's audit command shows nothing serious | SI-07 |
| Real phone | All pages and the form on one phone, on mobile data | RE-13 |

## Outside requests, fonts and statistics

| Check | How | Rules |
|---|---|---|
| Known hosts only | Clean browser, developer tools, Network tab, each page: every host is on the provider list | WS-04, LC-01 |
| Own fonts | No request to `fonts.googleapis.com` or `fonts.gstatic.com` | LC-05 |
| Cookies and storage | Application tab before any click: nothing that is not essential. With a banner, repeat after "no" and after taking a yes back | LC-03 |
| No recording | The statistics tool has screen recording and form tracking switched off | LC-04 |

## Form

| Check | How | Rules |
|---|---|---|
| It arrives | Send one real message from a phone, reply to it, and see the reply arrive | WS-01 |
| It refuses | Post to the form's address with `curl`: a second recipient, a line break in the name, the hidden field filled, a very long message. Nothing is sent | WS-01 |
| It is limited | Send one more than the hourly limit. The last one is refused with a clear text | SI-06 |
| It fails loudly | With a wrong mail key on a preview copy, the visitor sees what to do instead (a phone number), the typed text stays, and you get an alert. With an outside form service, send while offline and check the text, and ask the service how it reports failed sends | RE-01, WS-01 |
| The notice is there | Next to the button, in the visitors' language, with a link to the policy and no box ticked in advance | LC-02 |

## Domain and email

| Check | How | Rules |
|---|---|---|
| Accounts | Dated screenshots: owner's name, two-step login, renewal, transfer lock, a payment card that stays valid | WS-02 |
| DNS list | Every record has a line that says what it is for. Nothing points to a closed service | WS-02 |
| Email is trusted | In a received message, "show original" says pass for SPF, DKIM and DMARC. A domain that sends no email has the "sends nothing" records | WS-03 |

## Legal and content

| Check | How | Rules |
|---|---|---|
| Privacy policy | Compare it with the data and provider tables, line by line. Linked from every page | LC-01, LC-06 |
| Accessibility | A free checker (axe or Lighthouse) shows no serious problem on each page. Do the main task by keyboard only, once with a screen reader, and at 400 percent zoom. The statement is linked and has a contact and a date | LC-17 |
| Pictures and fonts | A list with source and licence for each. No photo keeps its location data | LC-13 |
| Claims | The owner confirms each number, review, prize and logo | LC-12 |
| Israel | Notice points of LI-01, accessibility statement of LI-06, reason for data abroad of LI-08 | LI-01, LI-06, LI-08 |
| Germany | "Impressum" is one click away from every page | LD-01 |

## Running it

| Check | How | Rules |
|---|---|---|
| Spending | Dated screenshot of the plan and what happens at its limit. If there are alerts, one test alert arrived | SI-04 |
| Uptime | An outside monitor looks for a sentence on the page. Prove the alert once by making it look for a sentence that is not there | RE-10 |
| Backup | A fresh clone on another computer builds the same site. A second copy of the original photos and of anything kept in a CMS or form service exists elsewhere | SI-09 |
| CMS | Automatic updates on, unused plugins deleted, two-step login for every admin | WS-05, LG-04 |
| Next look | A date and a name for the yearly check: updates, accounts, policy, links, old messages deleted | |
