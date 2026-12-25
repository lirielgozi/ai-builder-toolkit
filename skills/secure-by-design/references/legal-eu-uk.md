# EU and UK

Load this file when the project offers something to people in the EU or UK, or tracks what they do
there, even if the business is elsewhere. Read [legal-common.md](legal-common.md) first.

The EU is changing this area. A proposal to move cookie rules into the GDPR was still being
negotiated in late 2026, so check it at each refresh.

### LE-01: The GDPR can apply from outside the EU
- **Applies when:** The project offers goods or services to people in the EU, paid or free, or monitors their behaviour there.
- **Jurisdiction:** EU, GDPR Articles 3, 13 and 27. The UK keeps its own version.
- **Threshold:** No size limit. A site that can merely be opened from the EU is not automatically covered. Signs of targeting are an EU language, currency, delivery or advertising.
- **Requirement:** Decide in the spec whether you target the EU. If yes, name a legal basis for each use of data, give the full notice of Article 13, support the rights of LC-08, and check whether you need a representative in the EU. Occasional, low-risk processing is exempt from the representative.
- **Why:** This one answer decides whether most rules in this file apply.
- **Test:** The spec states the decision and its signs. Compare the policy with the Article 13 list, item by item.
- **Lawyer:** Yes if you target the EU as a business.
- **Source:** https://gdpr-info.eu/art-3-gdpr/, https://gdpr-info.eu/art-13-gdpr/, https://gdpr-info.eu/art-27-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-02: Report a breach within 72 hours
- **Applies when:** Personal data under the GDPR was lost, changed or seen without permission.
- **Jurisdiction:** EU, GDPR Article 33.
- **Threshold:** Every breach, unless it is unlikely to put people at risk.
- **Requirement:** Tell the supervisory authority without delay and, where feasible, within 72 hours of becoming aware. Send details in stages if you do not have them all. Keep a record of every breach, reported or not.
- **Why:** The clock starts when you know, not when you have finished the investigation.
- **Test:** The yearly exercise of LC-09 reaches a filled-in first report well within 72 hours.
- **Lawyer:** Yes, at once.
- **Source:** https://gdpr-info.eu/art-33-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-03: Cookies and device storage
- **Applies when:** Pages store or read anything on the device of a visitor in the EU or UK.
- **Jurisdiction:** EU, ePrivacy Directive Article 5(3), through national laws. UK, PECR regulation 6 and Schedule A1.
- **Threshold:** EU: consent, except for carrying the communication or a service the user asked for. UK since 5 February 2026: also exceptions for the site's own statistics and for appearance, if people get clear information and an easy way to object.
- **Requirement:** Follow LC-03. The rule covers local storage, pixels and fingerprinting, not only cookies. Do not use the UK statistics exception for EU visitors. Some EU countries allow limited analytics, which must be checked country by country.
- **Why:** The UK and EU rules no longer match, so one banner setting may not fit both.
- **Test:** Run the test of LC-03 once with an EU location and once with a UK one.
- **Lawyer:** When advertising is part of the business.
- **Source:** https://www.legislation.gov.uk/eudr/2002/58/article/5, https://www.legislation.gov.uk/uksi/2003/2426/regulation/6, https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-04: Marketing email
- **Applies when:** The project sends promotion by email or text to people in the EU or UK.
- **Jurisdiction:** EU, ePrivacy Directive Article 13. UK, PECR regulation 22.
- **Threshold:** The first message.
- **Requirement:** Get consent first. The exception is a customer whose address you got in a sale, for your own similar products, with an easy free way to refuse at the time and in every message.
- **Why:** Buying a list or adding contact-form senders to a newsletter does not meet this.
- **Test:** The tests of LC-07. Also assert that each subscriber record says "consent" or "existing customer", with the evidence.
- **Lawyer:** For business-to-business campaigns, where countries differ.
- **Source:** https://www.legislation.gov.uk/eudr/2002/58/article/13, https://www.legislation.gov.uk/uksi/2003/2426/regulation/22
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-05: European Accessibility Act
- **Applies when:** The project sells to consumers online, or offers banking, transport, telephony, e-books or media services in the EU.
- **Jurisdiction:** EU, Directive 2019/882, through national laws. It is not UK law.
- **Threshold:** Applies since 28 June 2025. A microenterprise that provides services is exempt: fewer than 10 people and at most EUR 2 million in turnover or balance sheet total.
- **Requirement:** Meet LC-17 for the whole purchase path, and publish how the service meets the requirements. If you use the exemption, record the numbers and check them each year.
- **Why:** Online shops are named in the directive. The exemption ends when the business grows.
- **Test:** The tests of LC-17 on search, product, cart, checkout and account pages.
- **Lawyer:** When you are near the threshold or sell in several countries.
- **Source:** https://www.legislation.gov.uk/eudr/2019/882/article/2, https://www.legislation.gov.uk/eudr/2019/882/article/4, https://www.legislation.gov.uk/eudr/2019/882/article/31, https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-06: Withdrawal button for online contracts
- **Applies when:** Consumers in the EU can make a contract on the site and have a right to withdraw.
- **Jurisdiction:** EU, Directive 2023/2673, which adds Article 11a to the Consumer Rights Directive. National laws differ, and some countries were late.
- **Threshold:** Contracts made through an online interface. Applies from 19 June 2026.
- **Requirement:** Give a clear function such as "withdraw from contract here", easy to find during the whole withdrawal period and without a login where possible. A second step says "confirm withdrawal". Send a confirmation with date and time by email at once.
- **Why:** It is new, so older shop templates and checklists do not have it.
- **Test:** In test mode, buy as a guest, withdraw through the button, and assert the two steps and the email with its content and time.
- **Lawyer:** Yes for a shop that sells in the EU. We read law firm summaries, not the official text.
- **Source:** https://www.hlc.com/en/publications/eu-consumer-protection-law-update-new-mandatory-withdrawal-button-what-online-traders-need-to-know
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** Read from a law firm summary. The official text of Directive 2023/2673 and the national laws were not opened.

### LE-07: Children's consent age
- **Applies when:** An online service is offered directly to children and relies on consent.
- **Jurisdiction:** EU, GDPR Article 8. The UK also has a children's code, which we could not open to check.
- **Threshold:** Under 16, and a country may lower it to no less than 13.
- **Requirement:** Get consent from a parent and make reasonable efforts to verify it. Follow LC-10. Read the UK children's code on the ICO site if children in the UK are likely to use the service.
- **Why:** The age differs by country, so one fixed number is wrong somewhere.
- **Test:** The tests of LC-10 with the age limit of each country you serve.
- **Lawyer:** Yes.
- **Source:** https://gdpr-info.eu/art-8-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** The UK children's code page on the ICO site could not be opened.

### LE-08: Say that it is an AI
- **Applies when:** People in the EU talk to a chatbot or voice bot, or see content made by AI.
- **Jurisdiction:** EU, AI Act Article 50.
- **Threshold:** Any AI system that talks directly with people, unless it is obvious. Listed to apply from 2 August 2026. The AI Act was amended in 2026 and we did not check the final text of every date.
- **Requirement:** Say at the latest in the first message that this is an AI, in a clear and accessible way. Check the current text for the marking of AI-made images, audio, video and text.
- **Why:** It costs one sentence.
- **Test:** Open the chat as a new visitor and assert that the notice comes before or with the first answer, and that a screen reader reads it.
- **Lawyer:** If the system affects hiring, credit, education, health or similar, since other duties may apply.
- **Source:** https://artificialintelligenceact.eu/article/50/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** Whether the 2026 amendment changed any date or duty in Article 50.

### LE-09: Notice and action for hosted content
- **Applies when:** The project stores content for users in the EU, such as posts, comments, listings or files.
- **Jurisdiction:** EU, Digital Services Act Article 16.
- **Threshold:** All hosting providers. Other duties in the act depend on size.
- **Requirement:** Give an easy electronic way to report content that someone believes is illegal, and handle reports as in LC-14.
- **Why:** The duty starts with hosting, not with being large.
- **Test:** The test of LC-14, sent by a person with no account.
- **Lawyer:** For an open platform or a marketplace.
- **Source:** https://www.eu-digital-services-act.com/Digital_Services_Act_Article_16.html
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified
