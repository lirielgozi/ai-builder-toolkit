# Privacy and legal rules for every project

Load this file for every project that other people will use, then load the country files that match
where the users are: [legal-israel.md](legal-israel.md), [legal-eu-uk.md](legal-eu-uk.md),
[legal-germany.md](legal-germany.md), [legal-us.md](legal-us.md). The rule follows the users more often than the company's address.

These rules turn the law into things you can build and test. A rule here says what most laws share,
and the country files hold the numbers.

### LC-01: The privacy policy matches what the project really does
- **Tags:** site, personal-data
- **Applies when:** The project collects any personal data, including IP addresses, analytics and form messages.
- **Jurisdiction:** Israel, EU, UK, US and most others.
- **Threshold:** Any personal data. See the country files for extra duties by size.
- **Requirement:** First list the real data: each field, cookie, log and outside service, with its purpose, storage time and receiver. Write the policy from that list, in the users' language, with a contact and a date. Link it from every page and every form. Change the policy in the same pull request that changes the data use.
- **Why:** A copied policy describes another company. A wrong promise can be worse than a missing one.
- **Test:** Keep the data list in the repository. A browser test compares cookies and outside requests with the list and fails on a new one. A check fails when a personal field is added to the database schema and the list does not change.
- **Lawyer:** Yes for the final text when you sell, hold sensitive data or serve several countries. A small contact-form site can start from the data list.
- **Source:** https://gdpr-info.eu/art-13-gdpr/, https://codes.findlaw.com/ca/business-and-professions-code/bpc-sect-22575/, https://he.wikisource.org/wiki/חוק_הגנת_הפרטיות
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-02: A short notice at every form
- **Tags:** form, personal-data
- **Applies when:** A form, checkout, chat or upload collects personal data.
- **Jurisdiction:** Israel, EU and UK by law. Good practice elsewhere.
- **Threshold:** Any personal data.
- **Requirement:** Next to the send button, say who collects the data, why, whether it is required and who receives it, with a link to the policy. Ask only for fields you use. Marketing is a separate box that starts empty (LC-07). Do not ask for "consent" to answer a message the person sent you, since a notice is enough for that in most cases.
- **Why:** The law wants people told when the data is taken, not in a page they never open. Fewer fields also bring more messages.
- **Test:** A browser test opens each form and asserts that the notice and policy link are visible and that no optional box is ticked. For each field, name the code that uses it.
- **Lawyer:** Only for sensitive data or unusual uses.
- **Source:** https://gdpr-info.eu/art-13-gdpr/, https://gdpr-info.eu/art-5-gdpr/, https://he.wikisource.org/wiki/חוק_הגנת_הפרטיות
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-03: Cookie consent only when it is needed
- **Tags:** site, analytics
- **Applies when:** The project stores or reads anything on the visitor's device: cookies, local storage, pixels, fingerprints.
- **Jurisdiction:** EU and UK require consent, with exceptions. Rules elsewhere differ.
- **Threshold:** Anything that is not strictly needed for what the visitor asked for.
- **Requirement:** First try to need no banner: only necessary cookies, and analytics without cookies or device ids. If something needs consent, nothing loads before a yes, "refuse" is as easy as "accept", and the choice can be changed later. Exceptions are in LE-03.
- **Why:** Most small sites can drop the banner by dropping the tracker. A banner that loads trackers anyway gives no protection.
- **Test:** In a clean browser with EU settings, load each page and refuse. Assert that there are no non-essential cookies, storage entries or requests. Accept, withdraw, reload and assert again.
- **Lawyer:** When advertising or cross-site tracking is part of the business.
- **Source:** https://www.legislation.gov.uk/eudr/2002/58/article/5, https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-04: No session replay without consent
- **Tags:** analytics
- **Applies when:** A tool records screens, clicks, typing or chat content.
- **Jurisdiction:** EU and UK consent rules, and wiretap claims in the US, mainly California (LU-03).
- **Threshold:** Any recording by you or a third party.
- **Requirement:** Leave it off by default. If it is really needed, ask first, mask all input and personal text, keep it for a short time, name the tool in the policy, and never run it on login, payment or health pages. Check what your analytics tool records, instead of assuming.
- **Why:** The recording reaches another company while the visitor types. That is the basis of many US lawsuits.
- **Test:** Before consent, assert that no replay script loads. After consent, type a marker into each field and assert that it is not in the outgoing data.
- **Lawyer:** Yes, if replay or chat recording is used with US visitors.
- **Source:** https://codes.findlaw.com/ca/penal-code/pen-sect-637-2/, https://natlawreview.com/article/california-narrows-cipa-litigation-sb-690-ends-pen-register-and-trap-and-trace, https://www.legislation.gov.uk/eudr/2002/58/article/5
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-05: Fonts and assets come from your own server
- **Tags:** site
- **Applies when:** Pages load fonts, scripts, icons or images from another company's server.
- **Jurisdiction:** EU mainly. A good habit everywhere.
- **Threshold:** Any request that shows a visitor's IP address to a third party without need.
- **Requirement:** Host fonts, icons and libraries with the site, as far as the licence allows (LC-13). Check pages built by a theme or plugin, since they often add Google Fonts by themselves.
- **Why:** A Munich court ruled in January 2022 that loading Google Fonts from Google passed the visitor's IP address on without a legal basis. It awarded EUR 100 to one plaintiff and an order to stop. It is one regional court and not a price per visitor, but the fix is free and also makes the site faster.
- **Test:** Load every page and fail on a request to `fonts.googleapis.com`, `fonts.gstatic.com` or any host that is not on the list of WS-04.
- **Lawyer:** No.
- **Source:** https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-612
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-06: Contracts with companies that hold your users' data
- **Tags:** site, personal-data
- **Applies when:** Hosting, email, analytics, support, payment or AI services process personal data for you.
- **Jurisdiction:** EU and UK (data processing agreement and transfer rules), Israel (outsourcing and transfer rules, LI-03 and LI-08).
- **Threshold:** Any personal data given to a processor.
- **Requirement:** This rule is about companies that work for you. LC-18 is about you working for your customers. Keep a list of providers with purpose, country, agreement link, and date accepted. Accept each provider's data processing agreement. For data that leaves the EU, UK or Israel, note which legal basis covers it.
- **Why:** You stay responsible for what your providers do with the data.
- **Test:** A check compares the services found in the code and configuration with the provider list and fails when one has no agreement or date.
- **Lawyer:** For sensitive data, large volumes or an unclear transfer basis.
- **Source:** https://gdpr-info.eu/art-28-gdpr/, https://gdpr-info.eu/art-44-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-07: Marketing messages only after a clear yes
- **Tags:** marketing
- **Applies when:** The project sends newsletters, offers, reminders to buy, or any promotion by email, SMS, WhatsApp or phone.
- **Jurisdiction:** All. Details in LI-05, LE-04, LU-04 and LU-05.
- **Threshold:** The first promotional message.
- **Requirement:** Use a separate empty box, and store who agreed, when, to what text, and from where. Every message names the sender and has a working way out that takes effect at once. Keep service messages (receipts, codes) free of promotion. Text messages need their own consent.
- **Why:** In Israel a person can claim a sum for each message, and in the US for each text or automatic call, without proving damage. US email breaches are pursued by the authorities, state attorneys and internet providers, not by each recipient.
- **Test:** Sign up without the box and assert that no marketing is ever queued. Unsubscribe and assert that the next campaign skips the person. Show the stored proof of consent for a random subscriber.
- **Lawyer:** Yes before SMS campaigns to the US, and for bought or old lists.
- **Source:** https://www.legislation.gov.uk/eudr/2002/58/article/13, https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business, https://he.wikisource.org/wiki/חוק_התקשורת_(בזק_ושידורים), https://www.law.cornell.edu/uscode/text/15/7706
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-08: Data has an end date, and people can ask
- **Tags:** personal-data
- **Applies when:** The project stores personal data.
- **Jurisdiction:** Israel (access and correction), EU and UK (access, correction, deletion and more), California above a threshold (LU-01).
- **Threshold:** Any stored personal data.
- **Requirement:** Give each kind of data a storage time and a job that deletes it. Build export, correction and deletion of one person's data, including files, logs, search indexes and outside services. Say how backups age out, and what happens to a customer's data when their subscription ends. Verify who is asking before you hand anything over. Some records must be kept by law, such as invoices, so list them.
- **Why:** Data you no longer hold cannot leak. Doing this by hand across ten systems takes days.
- **Test:** Create a person with a marker in every place, delete them, and search all stores for the marker. Move the clock forward and assert that the expiry job removes old records. Ask for another person's data and expect a refusal.
- **Lawyer:** For the list of what must be kept, and for a disputed request.
- **Source:** https://gdpr-info.eu/art-5-gdpr/, https://gdpr-info.eu/art-17-gdpr/, https://he.wikisource.org/wiki/חוק_הגנת_הפרטיות
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-09: A breach plan written before the breach
- **Tags:** personal-data, login
- **Applies when:** The project stores personal data, passwords or payment records.
- **Jurisdiction:** All. Deadlines in LI-04 and LE-02. US states have their own laws, which are not checked here.
- **Threshold:** Any personal data. The duty to report depends on risk and size.
- **Requirement:** One page that says who decides, who is called, how to cut access and change every key, where the logs are, which authority to tell and by when, and a draft message to users. Record every breach, including those you do not report.
- **Why:** The EU clock is 72 hours and the Israeli rule says immediately. That is too short to start reading the law.
- **Test:** Once a year, run a one-hour exercise with a made-up leak. Time how long it takes to find what was read, change all keys and fill in the report form.
- **Lawyer:** Yes, at once, when a real breach happens.
- **Source:** https://gdpr-info.eu/art-33-gdpr/, https://www.gov.il/he/service/report-of-data-breach
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-10: Children
- **Tags:** children
- **Applies when:** The project is made for children, is likely to attract them, or learns that a user is a child.
- **Jurisdiction:** US (LU-06), EU and UK (LE-07).
- **Threshold:** Under 13 in the US. Under 13 to 16 for consent in the EU, by country.
- **Requirement:** Decide and write down who the project is for. A general site has no broad duty to ask for birth dates, so do not collect them only "to be safe". If the project is for children, or you learn that a user is a child, collect the minimum and get a parent's consent as the law requires. Leave out advertising profiles and public profiles for children.
- **Why:** Asking everyone for a birth date creates sensitive data, and also gives you the knowledge that starts the duties.
- **Test:** If there is an age question, enter a child's age and assert that no account or tracking starts without the parent step, and that going back does not let the user change the answer. Check that support has a written step for a report that a user is a child.
- **Lawyer:** Yes for any project aimed at children.
- **Source:** https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions, https://gdpr-info.eu/art-8-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-11: Terms, contact details and refunds are easy to find
- **Tags:** payments, consumers, subscriptions, login
- **Applies when:** The project sells something, has accounts, or gives a service to the public.
- **Jurisdiction:** All. Sale and cancellation rules in LI-07, LE-06 and LU-09.
- **Threshold:** The first sale or account.
- **Requirement:** Show the business name, address or legal contact, and a working way to reach a person. Before payment, show the full price, what renews and when, and how to cancel and get a refund. Cancelling is as easy as signing up. Users accept terms with a clear action, and the version they accepted is stored.
- **Why:** Hidden renewals and hard cancellation bring chargebacks, complaints and law cases. Terms nobody accepted protect nobody.
- **Test:** In a browser test, buy and then cancel in test mode, count the steps of each, and assert that the renewal text is visible before payment. Assert that the terms version is stored with the account.
- **Lawyer:** Yes for the terms of a paid product, a marketplace or a subscription.
- **Source:** https://he.wikisource.org/wiki/חוק_הגנת_הצרכן, https://www.law.cornell.edu/uscode/text/15/8403
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-12: Claims you can prove
- **Tags:** site
- **Applies when:** The project promotes itself with results, numbers, reviews, comparisons, logos or badges.
- **Jurisdiction:** US rule checked. Most countries have a similar one.
- **Threshold:** Any objective claim, including one the reader would only understand between the lines.
- **Requirement:** Keep the proof for each claim before it is published. No invented reviews, counters, customers or "secure" and "compliant" badges. Health, safety and money results need real evidence. AI-written marketing text gets the same check.
- **Why:** The advertiser must have the evidence first. AI tools write confident numbers that nobody measured.
- **Test:** Keep a list of claims with their proof and date. Review every number, superlative, logo and review on the site against it before each launch.
- **Lawyer:** For health, finance or comparison with a named competitor.
- **Source:** https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-13: Licences for images, fonts, code and content
- **Tags:** site, dependencies
- **Applies when:** The project uses material that its owner did not make.
- **Jurisdiction:** All.
- **Threshold:** Any outside image, font, icon, music, text or package.
- **Requirement:** Keep a list with source, licence and proof of purchase. An image found by search is not free. Code in a repository with no licence may not be copied. A web font needs a licence for web use, and the Open Font License allows self-hosting with its text included. Check that package licences fit how you ship the product.
- **Why:** With no licence, the default is that all rights stay with the author. Finding this out after launch means redesign, a bill, or both.
- **Test:** Run a licence scanner in CI with an allowed list. A check fails when a file in the image or font folder is not in the list.
- **Lawyer:** For strong copyleft code in a closed product, or a claim you received.
- **Source:** https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository, https://openfontlicense.org/ofl-faq/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-14: User content has rules and a way to remove it
- **Tags:** user-content
- **Applies when:** Users can publish or share text, images, files or links that others see.
- **Jurisdiction:** All. Details in LE-09 and LU-10.
- **Threshold:** The first user post that others can see.
- **Requirement:** The terms say that users must have the rights and what is not allowed. Give a visible report button and a contact, a process with a time target, a log of decisions, and a way to block repeat offenders. Ask only for the rights you need in order to show the content.
- **Why:** The protection that hosts enjoy usually depends on acting after a notice.
- **Test:** Report a test item, and assert that it reaches a person, can be hidden from all pages, caches and search, and that the decision is logged and both sides are told.
- **Lawyer:** Yes for an open platform or a marketplace.
- **Source:** https://www.law.cornell.edu/uscode/text/17/512, https://www.eu-digital-services-act.com/Digital_Services_Act_Article_16.html
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-15: Sensitive data and biometrics
- **Tags:** health, personal-data
- **Applies when:** The project touches health, faith, politics, sex life, ethnic origin, genetics, criminal records, finances, face or voice recognition, or fingerprints.
- **Jurisdiction:** EU and UK special categories, Israel's sensitive data, Illinois biometrics (LU-07).
- **Threshold:** Any amount.
- **Requirement:** Ask first whether the feature can work without it. For login by face or finger, use passkeys, where the biometric stays on the device. Otherwise get explicit consent, encrypt it, separate it, limit access, set an early deletion date, and do the risk assessment of LC-19 before building.
- **Why:** The law is strictest here, and a face cannot be changed after a leak.
- **Test:** Assert that no biometric or marked sensitive field leaves the device or enters logs or analytics. It enters an AI prompt only if the spec lists that use and the person agreed to it. Assert that the feature refuses without a stored consent and deletes on time.
- **Lawyer:** Yes, before building.
- **Source:** https://gdpr-info.eu/art-9-gdpr/, https://codes.findlaw.com/il/chapter-740-civil-liabilities/il-st-sect-740-14-15/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-16: Regulated activities need a lawyer first
- **Tags:** health, finance, money
- **Applies when:** The project gives investment advice or signals, trades or holds money for others, lends, insures, gives medical advice or handles health records, sells medicine, alcohol or gambling, or helps with law or hiring decisions.
- **Jurisdiction:** All, and each country is different. Checked examples: LI-09 and LU-11.
- **Threshold:** Often the first customer. Personal use for yourself is usually a different case.
- **Requirement:** Stop and ask a lawyer before building for other people. Record the answer in the spec. A "not advice" line does not replace a licence.
- **Why:** The penalty can be criminal, and the answer may change the whole product.
- **Test:** The spec holds a dated decision on this rule. The launch checklist fails while it is open.
- **Lawyer:** Yes, always.
- **Source:** https://he.wikisource.org/wiki/חוק_הסדרת_העיסוק_בייעוץ_השקעות,_בשיווק_השקעות_ובניהול_תיקי_השקעות, https://www.law.cornell.edu/cfr/text/45/160.103
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-17: Accessible to WCAG 2.2 AA
- **Tags:** site, app-ui
- **Applies when:** People use the project through a screen.
- **Jurisdiction:** Legal duty in LI-06, LE-05 and LU-08. Good practice everywhere.
- **Threshold:** See the country rules.
- **Requirement:** Meet WCAG 2.2 level AA. In practice: text contrast of at least 4.5 to 1 (3 to 1 for large text, controls and icons), everything works by keyboard with a visible focus that nothing covers, targets are at least 24 by 24 CSS pixels or spaced apart, no sideways scrolling at 320 pixels wide, labels on every field, errors in text, alt text on images that carry meaning, captions on video, a simple alternative to dragging, and a login that allows paste and password managers. Set the page language and direction, including right to left. Publish an accessibility statement with a contact. An overlay widget is not a substitute for fixing the page.
- **Why:** Many people cannot use a site without this, and in many places it is the law.
- **Test:** Run an automated checker such as axe on every page in CI. It finds only part of the problems, so also go through the main task by keyboard only, with a screen reader (NVDA or VoiceOver), and at 200 and 400 percent zoom. Record the date and result.
- **Lawyer:** When you received a demand letter, or claim an exemption.
- **Source:** https://www.w3.org/TR/WCAG22/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-18: Know whether you decide about the data or work for someone who does
- **Tags:** processor
- **Applies when:** The project's customers put in data about other people, such as their clients, patients, pupils or staff.
- **Jurisdiction:** EU and UK (controller and processor). Israel has similar duties for who controls and who holds a database (LI-03).
- **Threshold:** The first business customer.
- **Requirement:** For each kind of data, write who decides why and how it is used. Usually your customer decides about their clients (controller) and you act for them (processor), while you decide about your customers' own accounts. As a processor, offer a data processing agreement, act only on the customer's instructions, list the companies you use, help with access and deletion, tell the customer about a breach without delay, and return or delete the data at the end. Do not use that data for your own purposes, AI training included. Keep a record of what you process. The exemption for small companies does not cover regular or sensitive processing.
- **Why:** People who never signed up with you still have rights, and business customers must ask for this agreement before they may use you.
- **Test:** Each table with personal data has a role in the data list of LC-01. Sign up as a business and assert that the agreement is accepted and stored. Export and delete one client's data as the customer, and run the breach exercise of LC-09 up to the message to customers.
- **Lawyer:** Yes for the agreement you offer.
- **Source:** https://gdpr-info.eu/art-4-gdpr/, https://gdpr-info.eu/art-28-gdpr/, https://gdpr-info.eu/art-30-gdpr/, https://gdpr-info.eu/art-33-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-19: A risk assessment before risky data use
- **Tags:** health, processor
- **Applies when:** The project uses sensitive data, scores or profiles people, watches a public place, or uses new technology on personal data in a way that could hurt someone.
- **Jurisdiction:** EU, GDPR Article 35, and the UK version.
- **Threshold:** Likely high risk to people. Always for large-scale sensitive data, for extensive automated evaluation with serious effects, and for large-scale monitoring of public places. National lists add more.
- **Requirement:** Before building, write the assessment (DPIA): what is done and why, whether it is needed and fair, what could go wrong for the people, and what you do about it. When you are the processor (LC-18), the customer owns it and you supply the facts. Update it when the use changes. In Germany, needing one also means needing a data protection officer (LD-03).
- **Why:** It is a duty with a date: before the processing starts. It also finds the features that are not worth their risk.
- **Test:** The spec links to a dated assessment with the four parts, and each measure in it names a rule or a test. The launch checklist fails without it.
- **Lawyer:** Yes, or a data protection specialist.
- **Source:** https://gdpr-info.eu/art-35-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LC-20: Messages through WhatsApp and similar platforms
- **Tags:** messages
- **Applies when:** The project sends reminders, updates or offers through WhatsApp or another messaging platform.
- **Jurisdiction:** The platform's own rules, everywhere, on top of the law on marketing (LC-07).
- **Threshold:** The first message, service messages included.
- **Requirement:** The person gave their number and agreed to get messages from this business, separately for each kind of message. The first message, and any message more than 24 hours after the person last wrote, uses a template that the platform approved. "Stop" works at once and in every system. An automatic answer offers a way to reach a person. Do not put health details or other sensitive data in messages. "You have an appointment at 10:00" is enough. When your customer sends to their clients, say in the agreement who collects the consent (LC-18).
- **Why:** The platform can block the number, and then all reminders stop. A message on a locked screen can be read by anyone nearby.
- **Test:** With a stub platform, try to send without stored consent, after "stop", and without a template after 24 hours, and expect no message. Assert that no template or variable holds a sensitive field.
- **Lawyer:** When messages touch health, or go out for your customers.
- **Source:** https://whatsappbusiness.com/policy/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified
