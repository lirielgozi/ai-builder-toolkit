# Short path for a plain website

For a marketing site, portfolio, small business site or landing page, with or without a contact
form. The visitor has no account, and the site takes no payments itself.

**Leave this path** and use the full [SPEC mode](mode-spec.md) as soon as the site gets a login,
its own checkout, user uploads, comments, or a chatbot that answers customers. A link to an outside
shop or booking service does not count, but the service belongs in the provider list.

## Ask

Ask only what you cannot see, in one message:

1. Which countries are the visitors from, and is the business Israeli?
2. What does a form collect, and where do messages go? Is there a newsletter?
3. Do you need visitor statistics or advertising pixels, or is a simple count enough?
4. Who owns the domain, and who will update the site after launch?

## Rules to load

Print them with `rules_check.py --show` and the ids of the rows that apply.

| When | Rules |
|---|---|
| **Every site** | WS-02 domain and DNS, WS-03 email authentication, WS-04 outside scripts, WS-06 only the site is published, TR-07 HTTPS and headers, SI-01 no secrets, SI-04 spending cap, SI-09 backup, RE-07 real 404, RE-10 uptime, RE-13 real phone, LC-01 privacy policy, LC-03 cookies, LC-05 own fonts, LC-12 true claims, LC-13 licences, LC-17 accessibility |
| Contact or quote form | WS-01, LC-02, RE-01, SI-06 |
| Newsletter or offers | LC-07 and the country rule for marketing |
| WordPress or another CMS | WS-05, LG-04 |
| Build tools or packages | SI-07 |
| Your own server instead of a site host | SI-03, SI-08, TR-06 |
| Statistics, pixels, chat, replay | LC-04, LC-06 |
| **Visitors in Israel** | LI-01, LI-06, plus LI-05 for marketing and LI-08 for providers abroad |
| **Visitors in the EU or UK** | LE-01, LE-03, plus LE-04 for marketing and LE-05 for a service to consumers |
| **Visitors in the US** | LU-02, LU-08, plus LU-03 for chat, replay or pixels and LU-04 for marketing |

## Good defaults

These settle most questions before they come up:

- A static site on a managed host, so there is no server to patch.
- No banner, because there is nothing to consent to: self-hosted fonts, statistics without cookies,
  videos and maps that load on click.
- A form with name, contact and message only, sent through a small function or a form service with a
  fixed recipient.
- The domain, the host and the mail account in the owner's name, with MFA.
- The repository as the backup of a static site, plus a copy of anything kept only in a CMS or form
  service.
- A spending cap where the host has one, and an alert everywhere else.

## The spec section, about one page

```markdown
## Security, reliability, privacy and legal

**Profile:** plain website. Visitors: Israel. Form: name, phone, message. Statistics: without cookies.
**Rules checked on:** YYYY-MM-DD

| Rule | In this project | Done when |
|---|---|---|
| WS-01 form | Goes to one fixed address, 5 per hour per IP | Direct post with a second recipient is refused, live test message arrives |
| SI-04 cap | Host pauses at 20 USD, alert at 10 | Dated screenshot, alert arrived once |
| RE-07 404 | Own page with a link home | `/no-such-page` answers 404 |
| ... | | |

**Does not apply, because:** login and access rules (no accounts), payments (link to an outside shop),
cookie consent (nothing non-essential is stored).
**This changes if:** a pixel is added (LC-03, LC-04), a newsletter starts (LC-07), clients get accounts
(full spec).
**Open for the owner:** ...
```

Group rules that share one test, and leave out rules that only repeat a default of the host. Keep
the table to what someone must do or check.

## Check before launch

Most of it is one browser test plus a short list by hand:

- Load every page in a clean browser. No request goes to a host that is not on the list, there are no
  unexpected cookies, the headers are there, and an accessibility checker finds nothing serious.
- Post the form the wrong ways of WS-01, then send one real message and see it arrive.
- Ask for a missing page, `/.git/config` and `/.env` on your own site.
- Read SPF, DKIM and DMARC as "pass" in a received message.
- Walk through on a real phone, and once by keyboard only.
- See the uptime alert arrive once, and find the backup.
