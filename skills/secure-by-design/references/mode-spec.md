# SPEC mode

Adds one section to the spec: "Security, reliability, privacy and legal". It works for a new spec,
an existing one, and in plan mode, where the section goes into the plan. For a plain website, use
[site-path.md](site-path.md) instead.

## 1. Find out what kind of project it is

Read the conversation, the spec and the code first. Then ask what is still open, in one message, with
your guess for each so the user can simply confirm:

| Question | Why it matters |
|---|---|
| Public, for invited people, or only for you? | A tool only its owner reaches needs far less law, but as much access control |
| Who are the users, in which countries, and can they be children? | Picks the country files |
| Do people log in, and are there admins or several customers? | Access and login rules |
| Does it take money, or act on money? | Payments, duplicates, regulated activity |
| Can users upload or publish? | Upload and takedown rules |
| Does it send email or SMS, and is any of it promotion? | Consent, limits, domain setup |
| Does it use AI, and can the AI act? | AI rules, spending caps |
| What data does it hold, and is any of it sensitive? | Security level, retention, breach duties |
| Where does it run, and who pays the bill? | Server rules, spending caps, transfers abroad |
| How bad is an hour offline, or a lost day of data? | Uptime and backup targets |

Do not ask about what you can infer. If the user does not know, choose the safer reading, write it
down as an assumption, and go on.

**Stop signs.** If LC-16 (regulated activity), LC-15 (sensitive data) or LC-10 (children) applies,
say so at the top, before any design. The answer of a lawyer may change the product.

## 2. Choose the rules

Load the files that match from the table in [SKILL.md](../SKILL.md), and test each rule's "Applies
when" line against the project. Judge by the facts, not by habit: an internal tool with a login
still needs AC-01 to AC-04, and a public site without accounts needs none of the login file.

## 3. Write the section

Adapt each requirement to this project, with real names, routes and numbers. Do not paste the rule.
Choose limits (timeouts, sizes, session length, backup times) by risk, and give the reason.

```markdown
## Security, reliability, privacy and legal

**Profile:** <public or private, users, countries, login, money, uploads, messages, AI, data, hosting>
**Rules checked on:** YYYY-MM-DD, with the secure-by-design skill
**Assumptions:** <each one the owner has not confirmed>

### Needs a decision or a lawyer first
- LC-16: <question, who answers, what waits for it>

### Rules for this project
| Rule | In this project | Acceptance test | Built in |
|---|---|---|---|
| AC-01 default deny | All routes private except `GET /`, `/login`, `/health` | New route without a session gets 401 | Step 1 |
| AC-03 route walk | Reads the router's own list | Fails when any private route answers without a session | Step 1 |
| RE-02 timeouts | Payment API 8 s, mail 5 s, because ... | Stub that never answers gives a clean error in time | Step 3 |

### Limits and targets
| What | Value | Why |
|---|---|---|
| Lost data we accept (recovery point) | 1 hour | Orders cannot be re-entered |

### Data list
| Data | Why | Where | Who receives it | Deleted after |
|---|---|---|---|---|

### Does not apply, because
| Area or rule | Reason | What would change that |
|---|---|---|
| IN-12 uploads | No uploads | Adding profile pictures |

### Accepted risks
| Rule | Why not now | Accepted by | Look again on |
|---|---|---|---|
```

What makes the section good:

- **Every rule has a test that can fail**, with an input and an expected result. "Login is secure" is
  not a test. "Every route in the router's list gives 401 without a session" is.
- **The tests are placed in the build steps.** The protection and its test belong to the step that
  builds the feature, not to a "security" step at the end.
- **"Does not apply" is grouped by area**, a line each, with the change that would bring it back.
  This list is what protects the project a year later.
- **It fits the project.** A small internal tool may need 15 rules, a public shop 60. If it is getting
  long, group rules with one test, but do not drop the test.

## 4. Finish

Tell the user in a few lines: the profile, the three or four rules that shape the design, what needs
their decision, and the assumptions. For an existing spec, add the section and list which other parts
of the spec it contradicts. Change those only with the user's yes.

When a rule used here is past its review time (`rules_check.py --stale`), check its source before the
spec relies on a number or a date from it.
