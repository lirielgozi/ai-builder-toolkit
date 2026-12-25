# SPEC mode

Adds one section to the spec: "Security, reliability, privacy and legal". It works for a new spec, an
existing one, and in plan mode, where the section goes into the plan. For a plain website, use
[site-path.md](site-path.md) instead.

**No spec yet?** Write a short one first, about a page: who it is for, what they do with it, the main
screens, the data, the build steps. Without it there is nothing to attach the rules to. If the idea
itself is unclear, ask before writing.

## 1. Find out what kind of project it is

Read the conversation, the spec and the code first. Then ask what is still open, in one message, with
your guess for each so the user can simply confirm:

| Question | Why it matters |
|---|---|
| Public, for invited people, or only for you? | A tool only its owner reaches needs little law, but as much access control |
| Are the customers private people or businesses, or both? | Cancelling, withdrawal and accessibility rules protect consumers (LC-11, LI-07, LE-05, LE-06, LD-02). A one-person business may count as either, so ask a lawyer when it matters |
| Which countries, and can users be children? | Picks the country rules |
| Do you hold data about people who are not users themselves, such as your customers' clients? | Changes your role and adds an agreement (LC-18) |
| What data, and is any of it sensitive (health, money, faith, face)? | Risk assessment, second factor, retention, breach duties |
| Do people log in, and are there admins or several customers? | Access and login rules |
| Does it take money, act on money, or do anything by itself? | Payments, duplicates, limits, stop switch, regulated activity |
| Can users upload or publish? | Upload and takedown rules |
| Does it send email, SMS or WhatsApp, and is any of it promotion? | Consent, limits, platform rules, domain setup |
| Does it use AI, can the AI act, and does it advise on health or money? | AI rules, spending caps |
| Where does it run, how is it deployed, and who pays the bill? | Server, pipeline and container rules, spending caps, transfers abroad |
| How bad is an hour offline, or a lost day of data? | Uptime and backup targets |

Do not ask about what you can infer. If the user does not know, choose the safer reading, write it down
as an assumption, and go on.

**Stop signs.** Regulated activity (LC-16), sensitive data (LC-15), a risk assessment (LC-19) or children
(LC-10) go to the top, before any design. A lawyer's answer may change the product.

## 2. Choose the rules

1. Run `rules_check.py --list` and pick by title and tag, using the answers above. `--list --tags ...`
   narrows it.
2. Print the picked rules with `--show`, in two or three groups. Do not open whole rule files.
3. Test each rule's "Applies when" line against the project. Judge by the facts, not by habit: an
   internal tool with a login still needs AC-01 to AC-04.
4. Drop what somebody else does. A managed host covers TR-03, TR-04 and TR-06. A login provider covers
   LG-05 and much of LG-01. Name them in one line, with the setting to check once.
5. Run `--stale`. If a chosen rule is due, open its source before the spec relies on its number or date.

A target country without its own file (France, Canada and so on) is an open point for a lawyer. Say
so, instead of staying silent. Tax, VAT and invoices are outside this skill, so name them as open too
when the project sells.

## 3. Write the section

**It starts with a part for the owner**, who may not be technical. No ids and no terms like CSRF or
HSTS there. Then comes the part for the builder. Adapt each requirement to this project, with real
names, routes and numbers. Do not paste the rule, and do not write "as in the rules".

```markdown
## Security, reliability, privacy and legal

### In plain words
**What could happen:** <the three to five real dangers of this project, a sentence each: who is hurt,
and how. For example: "One trainer could see another trainer's clients.">
**What you must decide:** <each choice, with a recommendation and what waits for it.>
**What needs a lawyer:** <the question as you would ask it.>
**What it costs:** <money per month, work before launch, and work every month or year. Write "not known,
check X" instead of guessing.>

### Profile
<users, countries, consumers or businesses, data and about whom, login, money, messages, AI, hosting>
**Assumed, not confirmed:** <...>  **Rules checked on:** YYYY-MM-DD

### What we build
| In this project | Proof that it works | Step | Rules |
|---|---|---|---|
| Everything is private except the home page, login and `/health` | A new route without a session is refused. A test walks all routes and fails if one is open | 1 | AC-01, AC-03 |
| Payment calls give up after 8 seconds, because the slowest normal answer is 5 | A payment service that never answers gives a clear message in time | 3 | RE-02 |

### Limits and targets
| What | Value | Why |
|---|---|---|
| Lost data we accept | 1 hour | Orders cannot be entered again |

### Data
| Data | About whom | We decide or our customer | Why | Where and who gets it (country) | Deleted after |
|---|---|---|---|---|---|

### Not needed, because
| Area | Reason | What would change that |
|---|---|---|
| Uploads | There are none | Adding profile pictures |

### Accepted risks
| What | Why not now | Accepted by | Look again on | Rule |
|---|---|---|---|---|
```

What makes the section good:

- **The owner can read the first part alone** and answer every question in it.
- **Every line has a proof that can fail**, with an input and an expected result. "Login is secure" is
  not one.
- **The proofs sit in the build steps**, with the feature they protect, not in a "security" step at the
  end.
- **It fits.** Group rules that share one proof into one line, about 15 lines for a small tool and 30
  for a public app with payments. If a line covers so many rules that its proof becomes vague, split it.
- **"Not needed" goes by area**, a line each. This list protects the project a year later.

## 4. Finish

Tell the user in a few lines: the dangers, the decisions you need, and the assumptions. For an existing
spec, add the section and list which other parts of the spec it contradicts. Change those only with the
user's yes.
