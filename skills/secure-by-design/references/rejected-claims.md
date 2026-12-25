# Rejected and corrected claims

Claims that were checked and found false, exaggerated or unproven. Look here before adding a rule,
so that a refuted claim does not come back. New evidence can reopen one: then add a line instead of
deleting the old one.

| Claim | Verdict | What is true | Source | Checked |
|---|---|---|---|---|
| "One user under 13 without an age check is a COPPA violation" | Rejected | A general-audience site needs actual knowledge that a user is a child. It has no general duty to ask for birth dates. See LU-06. | [FTC](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions) | 2026-12-25 |
| "CAN-SPAM requires one-click unsubscribe" | Rejected | The law wants a clear way to opt out. One click is a Gmail rule for bulk senders. See LU-04. | [FTC](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business), [Gmail](https://support.google.com/a/answer/81126) | 2026-12-25 |
| "Missing row-level security alone triggers CCPA damages" | Rejected | There must be an actual breach caused by a lack of reasonable security. The missing setting is still a serious hole, see AC-06 and LU-01. | [Civil Code 1798.150](https://codes.findlaw.com/ca/civil-code/civ-sect-1798-150/) | 2026-12-25 |
| "Google Fonts costs EUR 100 per visitor" | Corrected | One regional court awarded EUR 100 to one plaintiff. There is no price per visitor. See LC-05. | [Judgment](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-612) | 2026-12-25 |
| "A login service let anyone in with a 52-character username" | Corrected | It needed AD or LDAP delegated login, no MFA, an earlier successful login in the cache, and the cache being used first. Fixed in October 2024. See LG-05. | [Okta advisory](https://trust.okta.com/security-advisories/okta-ad-ldap-delegated-authentication-username/) | 2026-12-25 |
| "A static site owner had to pay a $104,500 hosting bill" | Corrected | The bill was issued and then waived. See SI-04. | [Forum thread](https://answers.netlify.com/t/netlify-billing-horror-story/113392) | 2026-12-25 |
| "There were 5,114 US digital accessibility lawsuits in 2025" | Use with care | It is one vendor's count (UsableNet), not an official number. | No official source found | 2026-12-25 |
| "Analytics tools record keystrokes by default" | Unverified | No source was found that supports it in general. Check the tool in use, see LC-04. | None found | 2026-12-25 |
| "Every Israeli database must be registered" | Out of date | Since Amendment 13, registration is for data traders above 10,000 people and most public bodies. See LI-02. | [Law text](https://he.wikisource.org/wiki/חוק_הגנת_הפרטיות) | 2026-12-25 |
| "The FTC click-to-cancel rule is in force" | Out of date | A court struck it down in July 2025. A new process started in March 2026. See LU-09. | [Federal Register](https://www.govinfo.gov/content/pkg/FR-2026-03-13/html/2026-04952.htm) | 2026-12-25 |
| "Use a 10 second timeout, a 10 MB limit, a 30 minute session and a nightly backup" | Corrected | These are examples and not standards. Choose by risk. See RE-02, IN-02, LG-09 and SI-09. | [AWS on timeouts](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) | 2026-12-25 |
| "Add retries so failed calls succeed" | Corrected | Only for calls that are safe to repeat. A payment that timed out has an unknown result. See RE-03. | [Stripe](https://docs.stripe.com/error-low-level) | 2026-12-25 |
| "Disabling the button stops double submits" | Corrected | The server must enforce it. See RE-04. | [Stripe](https://docs.stripe.com/api/idempotent_requests) | 2026-12-25 |
| "Putting a key in an environment variable hides it" | Corrected | A value that the build puts into the frontend is public. See SI-01. | [Vite](https://vite.dev/guide/env-and-mode) | 2026-12-25 |
