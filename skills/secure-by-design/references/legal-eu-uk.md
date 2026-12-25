# EU and UK

Load this file when the project offers something to people in the EU or UK, or tracks what they do
there, even if the business is elsewhere. Read [legal-common.md](legal-common.md) first. For Germany,
add [legal-germany.md](legal-germany.md). Other EU countries also have national rules that are not
listed here, so name each target country and check it.

The EU is changing this area. A proposal to move cookie rules into the GDPR was still being
negotiated in late 2026, so check it at each refresh.

### LE-01: The GDPR can apply from outside the EU
- **Tags:** eu, uk, personal-data
- **Applies when:** The project offers goods or services to people in the EU, paid or free, or monitors their behaviour there.
- **Jurisdiction:** EU, GDPR Articles 3, 13 and 27. The UK keeps its own version.
- **Threshold:** No size limit. A site that can merely be opened from the EU is not automatically covered. Signs of targeting are an EU language, currency, delivery or advertising.
- **Requirement:** Decide in the spec whether you target the EU. If yes, name a legal basis for each use of data, give the full notice of Article 13, support the rights of LC-08, and check whether you need a representative in the EU. Occasional, low-risk processing is exempt from the representative. For people in the UK, give a way to complain about data use, acknowledge each complaint within 30 days, and mention this right in the policy. This has applied since 19 June 2026.
- **Why:** This one answer decides whether most rules in this file apply.
- **Test:** The spec states the decision and its signs. Compare the policy with the Article 13 list, item by item.
- **Lawyer:** Yes if you target the EU as a business.
- **Source:** https://gdpr-info.eu/art-3-gdpr/, https://gdpr-info.eu/art-13-gdpr/, https://gdpr-info.eu/art-27-gdpr/, https://cms.law/en/gbr/legal-updates/data-use-and-access-act-2025-new-statutory-rules-on-handling-data-protection-complaints-from-19th-june-2026
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** The UK complaints duty was read from a law firm summary, since the ICO page could not be opened.

### LE-02: Report a breach within 72 hours
- **Tags:** eu, uk, personal-data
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
- **Tags:** eu, uk, analytics, site
- **Applies when:** Pages store or read anything on the device of a visitor in the EU or UK.
- **Jurisdiction:** EU, ePrivacy Directive Article 5(3), through national laws. UK, PECR regulation 6 and Schedule A1.
- **Threshold:** EU: consent, except for carrying the communication or a service the user asked for. UK since 5 February 2026: also exceptions for the site's own statistics and for appearance, if people get clear information and an easy way to object.
- **Requirement:** Follow LC-03. The rule covers local storage, pixels and fingerprinting, not only cookies. Do not use the UK statistics exception for EU visitors. Some EU countries allow limited analytics, which must be checked country by country. The German text (section 25 TDDDG) has no exception for statistics.
- **Why:** The UK and EU rules no longer match, so one banner setting may not fit both.
- **Test:** Run the test of LC-03 once with an EU location and once with a UK one.
- **Lawyer:** When advertising is part of the business.
- **Source:** https://www.legislation.gov.uk/eudr/2002/58/article/5, https://www.legislation.gov.uk/uksi/2003/2426/regulation/6, https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1, https://www.gesetze-im-internet.de/ttdsg/__25.html
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-04: Marketing email
- **Tags:** eu, uk, marketing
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
- **Tags:** eu, consumers, site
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
- **Tags:** eu, consumers, payments
- **Applies when:** Consumers in the EU can make a contract on the site and have a right to withdraw.
- **Jurisdiction:** EU, Directive 2023/2673, which adds Article 11a to the Consumer Rights Directive. National laws differ, and some countries were late.
- **Threshold:** Contracts made through an online interface. Applies from 19 June 2026.
- **Requirement:** Give a clear function labelled "withdraw from contract here", easy to find during the whole withdrawal period, and usable without a login by people who bought as guests. The person gives or confirms their name, the contract and where to send the confirmation. A second step is labelled only "confirm withdrawal". Send a confirmation on a durable medium such as email, with the content, date and time, without undue delay.
- **Why:** It is new, so older shop templates and checklists do not have it.
- **Test:** In test mode, buy as a guest, withdraw through the button, and assert the two steps and the email with its content and time.
- **Lawyer:** Yes for a shop that sells in the EU.
- **Source:** https://eur-lex.europa.eu/eli/dir/2023/2673/oj/eng, https://www.hlc.com/en/publications/eu-consumer-protection-law-update-new-mandatory-withdrawal-button-what-online-traders-need-to-know
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** The national laws that put the directive into force.

### LE-07: Children's consent age
- **Tags:** eu, uk, children
- **Applies when:** An online service is offered directly to children and relies on consent.
- **Jurisdiction:** EU, GDPR Article 8. UK GDPR Article 8, and the UK children's code.
- **Threshold:** EU: under 16, and a country may lower it to no less than 13. UK: under 13.
- **Requirement:** Get consent from a parent and make reasonable efforts to verify it. Follow LC-10. Read the UK children's code on the ICO site if children in the UK are likely to use the service.
- **Why:** The age differs by country, so one fixed number is wrong somewhere.
- **Test:** The tests of LC-10 with the age limit of each country you serve.
- **Lawyer:** Yes.
- **Source:** https://gdpr-info.eu/art-8-gdpr/, https://www.legislation.gov.uk/eur/2016/679/article/8
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** The UK children's code is reported to cover any online service that people under 18 are likely to use. The ICO page could not be opened.

### LE-08: Say that it is an AI
- **Tags:** eu, ai
- **Applies when:** People in the EU talk to a chatbot or voice bot, or see content made by AI.
- **Jurisdiction:** EU, AI Act Article 50.
- **Threshold:** Any AI system that talks directly with people, unless it is obvious. In force since 2 August 2026. The 2026 amendment did not delay this.
- **Requirement:** Say at the latest at the first contact that this is an AI, in a clear and accessible way. Label deepfakes, and label AI-written text on matters of public interest unless a person reviewed it and takes editorial responsibility. If you offer a system that generates images, audio, video or text, its output also needs a machine-readable mark. The extra time for older systems ended on 2 December 2026.
- **Why:** It costs one sentence.
- **Test:** Open the chat as a new visitor and assert that the notice comes before or with the first answer, and that a screen reader reads it.
- **Lawyer:** If the system affects hiring, credit, education, health or similar, since other duties may apply.
- **Source:** https://artificialintelligenceact.eu/article/50/, https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LE-09: Notice and action for hosted content
- **Tags:** eu, uk, user-content
- **Applies when:** The project stores content for users in the EU, such as posts, comments, listings or files.
- **Jurisdiction:** EU, Digital Services Act Article 16. UK, Online Safety Act 2023, section 9 and Schedule 1.
- **Threshold:** EU: all hosting providers, though other duties depend on size. UK: services where users meet each other's content, with no exemption for being small in the texts we read. Comments and reviews on your own content alone are exempt.
- **Requirement:** Give an easy electronic way to report content that someone believes is illegal, and handle reports as in LC-14. For UK users, write an illegal content risk assessment before launch and keep it up to date.
- **Why:** The duty starts with hosting, not with being large.
- **Test:** The test of LC-14, sent by a person with no account. The spec links to the dated UK assessment, or says why it is exempt.
- **Lawyer:** For an open platform or a marketplace.
- **Source:** https://www.eu-digital-services-act.com/Digital_Services_Act_Article_16.html, https://www.legislation.gov.uk/ukpga/2023/50/section/9, https://www.legislation.gov.uk/ukpga/2023/50/schedule/1
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified
