# Rule changelog

Newest first, one short entry per pull request. A removed rule gets its own line in the form
`- Retired: XX-00, reason`, so that its id is never used again.

## 2026-12-26

- New rule RE-16: every release has a way back, a fresh backup before a database change, and a check
  of the live system from outside.

## 2026-12-25

- First version: 86 security, reliability and website rules, and 52 privacy and legal rules (common,
  Israel, EU and UK, Germany, US).
- Before the first release, an independent fact-check and trial runs changed 41 rules. They also
  led to 11 new rules: AC-09, SI-13, SI-14, RE-15, AI-07, LC-18, LC-19, LC-20 and LD-01 to LD-03.
- 18 rejected or corrected claims.
- Seven rules are only partly verified. `rules_check.py` lists them with what is open.
