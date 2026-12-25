# AUDIT mode

Goes through a project and says what protects it, what does not, and how you know.

**Read-only.** Do not change code, settings or data. Do not send requests to a live system, even
harmless ones, until the owner says yes to that exact check. Never test a system that is not the
user's. If you find a working secret, do not use it and do not print it. Give its place and say that
it must be replaced.

## 1. Establish the real exposure first

How bad a finding is depends on who can reach it. Write down, with evidence:

- What is reachable from the internet, through what, and what only from inside. Read the deploy files,
  proxy configuration, firewall rules and container ports.
- Who the users are, what they can do, and what an attacker would want: money, data, sending messages,
  computing power. Does the project act by itself?
- What data is stored, and in which countries the users are.
- **Which state each part is in:** live, deployed but not used, or only in the repository. Say how you
  know, since the code shows what should be deployed, not always what is.

How to rate by state:

| State | Rate |
|---|---|
| Live | What can happen today. The question is not "safe to launch" but "what must change now, and was it already used" (step 5) |
| Deployed, no users yet | As if it were live, since strangers can reach it |
| Only in the repository | "Before it is deployed". It does not count as an open door, and it is not in the "fix now" list |

A project with a single owner and no roles still needs the gate, the login, and limits on damage
(AC-09). AC-04, AC-05 and AC-08 shrink to one question: is there truly only one user? For the legal
rules, write "one user, the owner" once, and go on.

## 2. Choose the rules

Run `rules_check.py --list`. Whole areas that do not apply get one line ("AI: no model in the
project"). For the rest, print the short form with `--audit`, by tag or id. Open the full rule only when
you need its reason or source.

Start with what lets a stranger in: AC-02, AC-01, AC-03, then the other login paths, object access,
secrets and open ports. Follow the request from the socket to the data, instead of searching for the
name of a protection.

| Verdict | Means | Evidence |
|---|---|---|
| **HAVE IT** | On every path, and a test guards it | `file:line` of the protection and the test |
| **UNTESTED** | It works, but no test would notice if it broke | `file:line`, a word on why it works |
| **HOLE** | It is there, and there is a way around it | Full evidence and the way around |
| **MISSING** | It applies, and it is not there | Where you looked |
| **LIVE CHECK** | The answer is in settings you cannot see (DNS, cloud, billing, a dashboard) | The exact check to run |
| **NOT CHECKED** | You did not get to it, or could not decide | Why |
| **N/A** | It does not apply | The reason, once per area where possible |

"Uses a well-known library" is not evidence of how it is set up. Never turn NOT CHECKED into a softer
word.

**One bug is one finding.** When several rules touch it, the owner of the finding is the first rule in
this table, and the others are only mentioned:

| Finding | Owner | Also touches |
|---|---|---|
| A stranger gets past the gate because of how the path is read | AC-02 | AC-01, AC-03 |
| A route is public that should not be | AC-01 | AC-03, AC-07 |
| No test walks the routes | AC-03 | AC-01 |
| Guessing passwords or codes is not limited | LG-01, LG-02 | TR-09 |
| The limit or the log trusts a forged address | TR-01 | LG-01, SI-10 |
| A malformed request ends the process | TR-03 | RE-08 |
| Any other error ends the process | RE-08 | TR-03 |
| A stolen session can do too much | AC-09 | LG-04 |
| The system itself does too much | RE-15 | SI-09, AI-02 |
| A webhook is lost or counted twice | SI-12 | RE-04 |
| Helper container controls the host | SI-14 | SI-03 |

## 3. Try to prove yourself wrong

For each finding, look for what would make it false: a check in the proxy, a framework default in this
version, a caller that already validates, code that never runs. Then write the exact steps by which
someone would use it, and what they would gain. If you cannot write the steps, it is at most a
weakness. A review with false alarms gets ignored, together with its true ones.

Also doubt the good news. For each important HAVE IT, look for a second way in: another login path, a
socket, an old API version, a job, a direct port.

**Proof on your own machine** turns a suspicion into a fact, cheaply and safely:

1. Work in a scratch folder outside the project, with no real `.env` and no network access to production
   or paid services.
2. Import the project's **real** gate and router, or the real function in doubt. Replace the database,
   outside services and timers with stubs that only record what was called. Do not copy the logic, or
   you test your copy.
3. If the project cannot be imported without starting it, start it with made-up settings on
   `127.0.0.1`, and check first that nothing runs by itself at startup.
4. Send the request over a raw socket, because HTTP clients tidy the path and the headers.
5. Run the case that should be refused, and next to it one that should pass. If both give the same
   answer, the setup is wrong and proves nothing.
6. Where a proxy is part of the question, run the same proxy version locally with the project's own
   configuration.
7. Keep the script outside the project. It becomes the failing test in BUILD.

## 4. Compare the documents with the configuration

Read the README, the docs, the policy texts and the comments for claims about safety: "only reachable
from inside", "encrypted", "two-factor", "backed up daily", "we do not share data". Check each against the
configuration and code. A false claim is a finding, because people rely on it and stop looking.

## 5. Live system with an open door: was it already used?

Do this before the fix goes out.

1. **Save the logs first.** A new deploy or restart often deletes container logs. Tell the owner at
   once, and name what to copy: proxy, app, login and cloud logs, with the dates they cover. Copy with
   the owner's yes, to a private place outside the repository, since they hold personal data.
2. Say how to recognise use of this door in those logs, for example the odd path, a private page with
   no login before it, or an unknown address. Search the copies, not the live system.
3. Report one of three answers: signs of use, no signs in logs that cover this period, or cannot be
   known because the logs are missing or do not record it. "No signs" is not "it did not happen".
4. If there are signs, or it cannot be known and secrets or personal data were reachable: replace the
   keys, end all sessions, and go to the breach plan (LC-09), where the clocks may be short.

## 6. Rank and report

Rank by what can really happen here: who can do it, how easily, and what it costs.

1. **Fix now:** live, and a stranger can get in, take data or money, or stop the service.
2. **Fix before launch or the next deploy:** needs an account or some luck, or is not live yet, or a
   legal duty that clearly applies.
3. **Plan:** a second layer, a missing test, a future risk.

Keep it short. The owner reads the first part, and the builder reads the findings.

```markdown
# Audit of <project>, YYYY-MM-DD, commit <hash>

**In short:** <is it safe, and what decides that. What to do first. No ids.>
**Exposure:** <live or not, what is reachable and by whom, with evidence>
**Was it used?** <only for an open door on a live system>

## Problems
### 1. <what can happen, in plain words> (fix now, proven locally, AC-02)
- **Where:** `src/server.ts:41`
- **How it would be used:** <steps>
- **What I tried to disprove it:** <...>
- **Fix:** <short>  **Test that would have caught it:** <short>

## Live checks, waiting for your yes
| Question | Exact check | Can it do harm? | Rule |
|---|---|---|---|

## Claims in the documents that are not true
| Claim, and where | What the configuration says |
|---|---|

## The rest
**HAVE IT:** AC-01 `src/gate.ts:12`, test `gate.test.ts:30`. LG-07 ...
**UNTESTED:** ...  **NOT CHECKED:** ... (why)  **N/A:** AI (no model), uploads (none) ...
```

Legal rules get facts only: "the policy does not name the analytics service" and not "this is illegal".
Mark what a lawyer must answer.

A report with open problems is itself sensitive. Give it to the user, and do not commit it to a public
repository or publish it.

Do not fix anything in this mode. When the user asks for the fixes, go to BUILD, and start each one with
the test that fails. If a real problem was not covered by any rule, tell the user, and offer LEARN mode
to add it.
