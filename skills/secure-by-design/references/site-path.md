# Short path for a plain website

For a marketing site, portfolio, small business site or landing page, with or without a contact
form. The visitor has no account, and the site takes no payments itself.

**Leave this path** and use the full [SPEC mode](mode-spec.md) as soon as the site gets a login, its
own checkout, user uploads, comments, or a chatbot that answers customers. A link to an outside shop
or booking service is fine, and the service goes into the provider list.

Two outputs, and they do not repeat each other:

1. **A spec section of about one page** (under about 500 words), with the 8 to 10 decisions that shape
   the site.
2. **The launch checklist:** copy the parts that apply from
   [site-launch-checklist.md](site-launch-checklist.md) into the project. Everything that is simply
   done and checked lives there, and the spec only links to it.

## 1. Ask, in one message, with your guess for each

1. Which countries are the visitors from, and is the business Israeli?
2. What does a form collect, and where do messages go? Is there a newsletter?
3. Do you need visitor statistics? Is a simple count without a banner enough?
4. Who owns the domain today, and who will update the site after launch?
5. For Israel: is the business an "עוסק פטור", or is its yearly turnover under 100,000 NIS? (LI-06)

## 2. Read only what the decisions need

Most sites need the first command. Add the rows that apply. Then run `rules_check.py --stale` and open
the source of any rule in the list that is due.

```bash
python scripts/rules_check.py --show WS-01 WS-02 SI-04 LC-01 LC-02 LC-03 LC-17
```

| When | Add |
|---|---|
| Visitors in Israel | LI-01, LI-06, and LI-05 for a newsletter |
| Visitors in the EU or UK | LE-01, LE-03, LE-05, and LE-04 for a newsletter |
| Visitors in Germany | also LD-01 |
| Visitors in the US | LU-02, LU-08, and LU-04 for a newsletter |
| WordPress or another CMS | WS-05 |
| Statistics from Google, pixels, live chat, screen recording | the block below, WS-04, LC-04 |
| Your own server instead of a site host | SI-03, SI-08, SI-14, TR-06 |

The tests in the rules are written for larger projects. For a site on this path, the checklist's
tests replace them.

## 3. Good defaults

These settle most questions before they come up:

- A static site on a managed host, so there is no server to patch.
- No banner, because nothing needs consent: fonts from the site itself, statistics without cookies,
  videos and maps that load on click.
- A form with name, contact and message only, sent by a small function or form service to one fixed
  address.
- Domain, host and mail accounts in the owner's name, with MFA.
- The repository as the backup, plus a copy of anything that exists only in a CMS or form service.
- A plan that stops instead of charging more, if the host has one. On Netlify's credit plans (read on
  2026-12-25) the free plan stops at its monthly credits, and paid plans pause the site when the
  credits run out, unless automatic recharge is turned on. Decide which is worse for this owner: a
  paused site or an extra charge.

## If the owner wants Google Analytics

Say the trade-off first: it gives more detail, and in return it brings cookies, a consent banner in the
EU and UK, data sent to Google, and a longer privacy policy. Many visitors refuse, so the numbers
are partial anyway. A simple counter without cookies needs none of that. If they still want it:

- **Load nothing from Google before a yes.** Google calls this the basic form of consent mode. In the
  advanced form, signals go to Google even before a choice and after a no, so do not use it here.
- "No" is as easy as "yes", and a link in the footer changes the choice.
- Turn advertising features off, choose the shortest storage time, and list Google in the policy and
  the provider list.
- **EU and UK:** consent is needed (LE-03). Do not count on the UK exception for statistics when the
  data goes to an outside company that may use it.
- **Israel:** we found no Israeli rule that names cookies. The notice duty holds (LI-01). The Privacy
  Protection Authority published its opinion on consent in February 2026. According to a law firm
  summary, continued browsing can sometimes count as consent, and an active choice is expected for
  profiling. The full text was not read. Asking first is the safe choice, and the owner may ask a
  lawyer whether less is enough.
- **Test:** in a clean browser, before a choice and after "no", there is no request to a Google address
  and no new cookie. After "yes", only the listed addresses appear.

Sources: [consent mode](https://support.google.com/analytics/answer/9976101),
[summary of the Israeli opinion](https://www.shibolet.com/גילוי-דעת-סופי-בנושא-הסכמה-מטעם-הרשות/),
[Netlify credits](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/configure-auto-recharge/).

## 4. The spec section

If there is no spec yet, write half a page about the site first: who it is for, its pages, who
updates it. Then add this. Keep 8 to 10 rows, merge what belongs together, and write each row so
that the owner understands it. Ids go last.

```markdown
## Security, reliability, privacy and legal

**In plain words:** <what could realistically go wrong with this site, in two sentences.>
**You decide:** <each open choice, with a recommendation.>
**Cost:** <money per month and time per year, or "not known yet, check X".>

**The site:** visitors in <countries>, form with <fields>, statistics <how>, hosted at <host>.
**Assumed:** <what nobody confirmed.>

| Decision | How we know it is done | Rules |
|---|---|---|
| Domain, hosting and mail belong to you, with two-step login and automatic renewal | Dated screenshots | WS-02 |
| Form messages go to one address, with limits against spam, and are never lost silently | A real message arrives, a wrong one is refused, a broken mail key raises an alert | WS-01, SI-06 |
| ... 6 to 8 more | | |

| Data | Why | Who gets it (country) | Deleted after |
|---|---|---|---|
| Name, phone, message | To answer | You, the mail service (US) | 12 months |

**Everything else** is in the launch checklist: `docs/launch-checklist.md`. Rules checked on YYYY-MM-DD.
**Not needed:** login, payments, uploads, AI. **This changes if** <the two or three likely additions>.
```

Rows that nearly every site has: accounts and domain, form, statistics and banner, privacy notice and
policy, accessibility, spending, updates and who does them, backup and uptime. The rest depends on the
site. If a row holds no choice and nothing special for this site, it belongs in the checklist.
