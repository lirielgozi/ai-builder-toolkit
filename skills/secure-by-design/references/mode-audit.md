# AUDIT mode

Goes through a project and says, for each rule that applies, whether it is met, with evidence.

**Read-only.** Do not change code, settings or data, and do not send requests to a live system,
even harmless ones, until the owner says yes to that exact check. Never test a system that is not
the user's. Running the project and its tests locally is fine when it cannot reach production or
paid services. If you find a working secret, do not use it and do not print it. Give its place and
say that it must be replaced.

## 1. Establish the real exposure first

How bad a finding is depends on who can reach it. Before looking for flaws, write down with
evidence:

- What is reachable from the internet, through what (CDN, proxy, port), and what only from inside.
  Read the deploy files, proxy configuration, firewall rules and container ports.
- Who the users are, what they can do, and what an attacker would want: money, data, sending
  messages, computing power.
- What data is stored, and in which countries the users are.
- The rules that apply, chosen as in [mode-spec.md](mode-spec.md) or [site-path.md](site-path.md).

Say which of these you could see and which you were told. The code shows what should be deployed, not
always what is.

## 2. Check each rule

Start with what lets a stranger in: AC-01, AC-02, AC-03, then the login paths, object access,
secrets, and exposed ports. Follow the request from the socket to the data, instead of searching for
the name of a protection.

| Verdict | Means |
|---|---|
| **HAVE IT** | The protection is there on every path, and you can point at it. Say whether a test guards it. |
| **PARTLY** | It is there but has a gap, or it works and nothing tests it |
| **MISSING** | It applies and you did not find it. Say where you looked. |
| **N/A** | It does not apply, with the reason |

Every verdict has `file:line` evidence, HAVE IT and MISSING as well. "Uses a well-known library" is
not evidence of how it is set up.

## 3. Try to prove yourself wrong

For each finding, look for what would make it false: a check in middleware or the proxy, a framework
default in this version, a caller that already validates, code that never runs. Then write the exact
steps by which someone would use it, and what they would gain. If you cannot write the steps, it is
at most a weakness. A review with false alarms gets ignored, together with its true ones.

Also doubt the good news. For each important HAVE IT, look for a second way in: another login path, a
socket, an old API version, a job, a direct port.

Keep these apart:

- **Confirmed in the code:** the code shows it, or a local test proved it.
- **Needs a live check:** it depends on settings you cannot see, such as cloud rules, DNS, billing
  caps or a dashboard switch. Give the exact check, and ask before running it.

## 4. Rank and report

Rank by what can really happen here: who can do it, how easily, and what it costs. Do not copy a
generic severity.

1. **Fix now:** a stranger can get in, take data or money, or stop the service.
2. **Fix before launch:** needs an account or some luck, or a legal duty that clearly applies.
3. **Plan:** a second layer, a missing test, a future risk.

```markdown
# Audit of <project>, YYYY-MM-DD, commit <hash>

**In short:** <two or three sentences: is it safe to launch, and what decides that>
**Exposure:** <what is reachable, by whom, with evidence>

## Problems
### 1. <what can happen, in plain words> (AC-02, fix now, confirmed in the code)
- **Where:** `src/server.ts:41`
- **How it would be used:** <steps>
- **What I tried to disprove it:** <what was checked>
- **Fix:** <short>  **Test that would have caught it:** <short>

## Needs a live check
| Rule | Question | Exact check | Risk of the check |
|---|---|---|---|

## All rules
| Rule | Verdict | Evidence | Tested? |
|---|---|---|---|

## Not covered
<what was not looked at, and why>
```

Legal rules get the same table, with facts only: "the policy does not name the analytics service"
and not "this is illegal". Mark what a lawyer must answer.

A report with open problems is itself sensitive. Give it to the user, and do not commit it to a
public repository or publish it.

Do not fix anything in this mode. When the user asks for the fixes, go to BUILD, and start each one
with the test that fails.

If a real problem was not covered by any rule, tell the user, and offer LEARN mode to add it.
