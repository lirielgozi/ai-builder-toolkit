# United States

Load this file when the project serves people in the US. Read [legal-common.md](legal-common.md)
first. Much of US law is by state. This file covers the federal rules and the state rules we
checked, mainly California and Illinois. Other states have their own privacy, breach and renewal
laws that are not listed here.

### LU-01: California consumer privacy (CCPA)
- **Tags:** us, personal-data
- **Applies when:** A business handles personal data of Californians and meets a threshold.
- **Jurisdiction:** California, CCPA.
- **Threshold:** Any one of these: yearly revenue above $26,625,000 ($28,488,750 from 1 January 2027), or data of 100,000 or more Californians or households, or half or more of the revenue from selling or sharing data.
- **Requirement:** Record in the spec whether a threshold is met. If yes, a lawyer sets up the notices and rights. In any case, take reasonable security steps, because that is what a breach case turns on.
- **Why:** After an actual breach caused by poor security, people can claim $107 to $799 each per incident ($114 to $855 from 1 January 2027). A missing setting without a breach does not trigger this.
- **Test:** A yearly comparison with the thresholds. The access tests AC-03 to AC-06 are the practical defence.
- **Lawyer:** Yes when a threshold is met.
- **Source:** https://cppa.ca.gov/regulations/cpi_adjustment.html, https://codes.findlaw.com/ca/civil-code/civ-sect-1798-150/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-02: California requires a posted privacy policy
- **Tags:** us, site, personal-data
- **Applies when:** A commercial site or online service collects personal data from people in California.
- **Jurisdiction:** California, CalOPPA, Business and Professions Code section 22575.
- **Threshold:** None by size.
- **Requirement:** Post a policy that is easy to find, with the kinds of data, who receives it, how changes are announced, the date it takes effect, and how the site treats "do not track" signals.
- **Why:** It has no size limit, so it reaches small sites that the CCPA does not.
- **Test:** A browser test finds the policy link on every page. Compare the policy with the list above.
- **Lawyer:** Rarely for a simple site.
- **Source:** https://codes.findlaw.com/ca/business-and-professions-code/bpc-sect-22575/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-03: California wiretap claims over chat, replay and pixels
- **Tags:** us, analytics
- **Applies when:** A third-party chat, replay, pixel or call recording tool runs for visitors in California.
- **Jurisdiction:** California, CIPA (Penal Code sections 631, 632 and 637.2).
- **Threshold:** The first visitor. $5,000 per violation.
- **Requirement:** Follow LC-04 and WS-04. Load such tools only after a yes, and tell people before a chat or call is recorded by another company.
- **Why:** SB 690, signed on 30 September 2026, ends private "pen register" suits over websites from 1 January 2027. Wiretap claims under section 631 remain.
- **Test:** The tests of LC-04 with a California location.
- **Lawyer:** Yes if such tools are in use, or a demand letter arrives.
- **Source:** https://codes.findlaw.com/ca/penal-code/pen-sect-637-2/, https://natlawreview.com/article/california-narrows-cipa-litigation-sb-690-ends-pen-register-and-trap-and-trace
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-04: Commercial email (CAN-SPAM)
- **Tags:** us, marketing
- **Applies when:** The project sends commercial email to people in the US.
- **Jurisdiction:** US federal. One-click unsubscribe is a Gmail rule and not part of this law.
- **Threshold:** The first message. Up to $53,088 per email. The Gmail rule applies to those who send more than 5,000 messages a day to Gmail.
- **Requirement:** True sender and subject, a sign that it is an advertisement, a valid postal address, and a clear way to opt out that works for at least 30 days. Stop within 10 business days, and at once is better. For large volumes, add the one-click headers that Gmail asks for.
- **Why:** The US does not demand consent first, but Israel, the EU and the UK do, so one global list follows the stricter rule (LC-07).
- **Test:** Assert on the template for the address and opt-out link. Opt out without a login and assert that the next send skips the person. Check the `List-Unsubscribe` headers.
- **Lawyer:** Rarely.
- **Source:** https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business, https://support.google.com/a/answer/81126
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-05: Texts and automatic calls (TCPA)
- **Tags:** us, messages, marketing
- **Applies when:** The project texts or calls people in the US by automatic means.
- **Jurisdiction:** US federal, 47 U.S.C. 227.
- **Threshold:** $500 per violation, up to $1,500 when it is wilful.
- **Requirement:** Marketing needs signed written consent, and an electronic signature counts. Store the proof. Send only between 8 a.m. and 9 p.m. in the recipient's local time, and respect the do-not-call list. The law allows up to 10 business days to honour STOP, but do it at once. Prefer email or an app message where it does the job.
- **Why:** Damages are counted per message, so one campaign can be enough to end a small company.
- **Test:** Assert that no number is texted without stored consent, and that STOP blocks every later message, from every system. Queue a message for a number where it is night, and expect it to wait.
- **Lawyer:** Yes before the first campaign.
- **Source:** https://www.law.cornell.edu/uscode/text/47/227, https://www.law.cornell.edu/cfr/text/47/64.1200
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** The opt-out rules are reported to have changed on 25 November 2026, and the final text was not read.

### LU-06: Children under 13 (COPPA)
- **Tags:** us, children
- **Applies when:** The service is directed to children, or you actually know that a user is under 13.
- **Jurisdiction:** US federal, COPPA.
- **Threshold:** Under 13. Up to $53,088 per violation.
- **Requirement:** Follow LC-10. A service aimed mainly at children treats every visitor as a child, and gets verifiable consent from a parent before collecting data. A mixed audience service may ask for age in a neutral way before it collects anything else. A general site has no general duty to ask for age, but must act once it knows.
- **Why:** The rule was amended in 2025, and the main date to comply was 22 April 2026, so older guides may be out of date.
- **Test:** The tests of LC-10. Also assert that a report about a child leads to deletion or parental consent.
- **Lawyer:** Yes for a service that may be directed to children.
- **Source:** https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions, https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** For apps: California law on age signals from phone systems and app stores is reported to start on 1 January 2027, and an app that receives the signal is treated as knowing the age. Its final text was not read.

### LU-07: Biometrics in Illinois (BIPA)
- **Tags:** us, health
- **Applies when:** The project collects face geometry, voiceprints, fingerprints or similar from people in Illinois.
- **Jurisdiction:** Illinois, 740 ILCS 14.
- **Threshold:** The first person. $1,000 for a negligent and $5,000 for a reckless or intentional violation. Since the August 2024 change, repeated collection from one person in the same way counts as one recovery.
- **Requirement:** Publish a retention and deletion schedule. Tell the person in writing what is collected, why and for how long, and get a written release (an electronic signature counts). Delete when the purpose ends, and at the latest three years after the last contact. Do not sell it.
- **Why:** People can sue directly, and photo tagging, voice cloning and face login can all fall under it.
- **Test:** The tests of LC-15. Assert that nothing is collected without a stored release.
- **Lawyer:** Yes, before building.
- **Source:** https://codes.findlaw.com/il/chapter-740-civil-liabilities/il-st-sect-740-14-20/, https://codes.findlaw.com/il/chapter-740-civil-liabilities/il-st-sect-740-14-15/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-08: Accessible websites (ADA)
- **Tags:** us, site, app-ui
- **Applies when:** A business open to the public in the US has a website or app.
- **Jurisdiction:** US federal, ADA Title III, as the Department of Justice reads it.
- **Threshold:** The guidance names no size limit and no required technical standard for private businesses.
- **Requirement:** Follow LC-17. WCAG is the usual yardstick.
- **Why:** The guidance says the law covers goods and services offered on the web. Lawsuits are common, though the yearly numbers come from vendors.
- **Test:** The tests of LC-17.
- **Lawyer:** When a demand letter arrives.
- **Source:** https://www.ada.gov/resources/web-guidance/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-09: Subscriptions that renew (ROSCA)
- **Tags:** us, subscriptions, payments
- **Applies when:** The project charges people in the US again and again, or turns a free trial into a paid plan.
- **Jurisdiction:** US federal, 15 U.S.C. 8403. Many states add their own rules.
- **Threshold:** The first subscriber.
- **Requirement:** Show all material terms clearly before taking payment details, get express informed consent before charging, and give a simple way to stop.
- **Why:** The FTC's wider "click to cancel" rule was struck down in July 2025, and the FTC asked for comments on a new one in March 2026. The law in this rule still applies.
- **Test:** The test of LC-11. Assert that the price, renewal date and way to cancel are visible before the card field.
- **Lawyer:** Yes for the state rules.
- **Source:** https://www.law.cornell.edu/uscode/text/15/8403, https://www.govinfo.gov/content/pkg/FR-2026-03-13/html/2026-04952.htm
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-10: Copyright takedown (DMCA)
- **Tags:** us, user-content
- **Applies when:** Users can upload content that others see, and people in the US use the service.
- **Jurisdiction:** US federal, 17 U.S.C. 512.
- **Threshold:** The first user upload.
- **Requirement:** To get the safe harbour, register an agent with the Copyright Office and show the contact on the site, renew the registration at least every three years (put a reminder in the calendar), remove material quickly after a proper notice, and have a policy that ends the accounts of repeat infringers.
- **Why:** The protection is not automatic. Without a registered agent, or after the registration has run out, it can be lost.
- **Test:** Find the agent on the site and in the public directory. Send a test notice through LC-14 and time the removal.
- **Lawyer:** For the first real dispute.
- **Source:** https://www.law.cornell.edu/uscode/text/17/512, https://www.copyright.gov/rulemaking/onlinesp/NPR/faq.html
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LU-11: Health records (HIPAA)
- **Tags:** us, health
- **Applies when:** The project handles health information for a US health provider, health plan or clearinghouse.
- **Jurisdiction:** US federal, 45 CFR 160.103.
- **Threshold:** Being a covered entity, or a business associate that works for one. A wellness app that sells straight to consumers is often outside HIPAA, but other laws can apply.
- **Requirement:** Decide with a lawyer whether you are in scope before touching the data (LC-16).
- **Why:** Being "HIPAA compliant" is a legal status with contracts behind it, not a badge.
- **Test:** The spec holds the dated decision. If you are in scope, no health data flows to a provider without a signed agreement.
- **Lawyer:** Yes, always.
- **Source:** https://www.law.cornell.edu/cfr/text/45/160.103
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified
