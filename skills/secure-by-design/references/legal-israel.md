# Israel

Load this file when users are in Israel or the business is Israeli. Read
[legal-common.md](legal-common.md) first.

The Hebrew law texts linked here are from Hebrew Wikisource, a public copy that is not the official
one. Check the official text before a decision that matters.

### LI-01: Notice when collecting data (section 11)
- **Applies when:** The project asks people in Israel for personal data.
- **Jurisdiction:** Israel, Privacy Protection Law, as amended by Amendment 13 (in force since 14 August 2025).
- **Threshold:** None. Any request for data that goes into a database.
- **Requirement:** The form says whether the person must give the data by law, the purpose, who controls it, who receives it, and the rights to see and correct it. Answer requests to see or correct data.
- **Why:** A court may award up to 10,000 NIS without proof of damage in listed cases, such as missing a proper notice or refusing access after the person asked for it.
- **Test:** Compare each form's notice with the five points, in Hebrew. Send a test request for access and time the answer.
- **Lawyer:** For sensitive data or when data is passed on to others.
- **Source:** https://he.wikisource.org/wiki/חוק_הגנת_הפרטיות, https://www.loc.gov/item/global-legal-monitor/2025-11-17/israel-amendment-to-privacy-protection-law-goes-into-effect/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-02: Registration, notice to the authority, and a privacy officer
- **Applies when:** The project keeps a database of people in Israel.
- **Jurisdiction:** Israel, Privacy Protection Law, sections 8A and 17B1.
- **Threshold:** Registration: a database whose main purpose is collecting data to pass to others as a business, with more than 10,000 people, and most databases of public bodies. Notice to the authority within 30 days: sensitive data on more than 100,000 people. Privacy officer: public bodies, data traders above 10,000 people, and those whose main activity is large-scale monitoring or large-scale sensitive data.
- **Requirement:** Write in the spec which of these applies and why. Most small sites and apps need none of them, but the other duties still hold.
- **Why:** Amendment 13 cut registration down, so older advice to "register every database" is out of date.
- **Test:** A yearly count of people and of sensitive records, compared with the thresholds, with an alert at 80 percent.
- **Lawyer:** Yes when you are near a threshold or trade in data.
- **Source:** https://he.wikisource.org/wiki/חוק_הגנת_הפרטיות, https://www.gov.il/he/service/notice-obligation
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-03: The data security regulations and their three levels
- **Applies when:** The project keeps a database of people in Israel.
- **Jurisdiction:** Israel, Privacy Protection (Data Security) Regulations, 2017.
- **Threshold:** Medium level: sensitive data, data trading or a public body, with exceptions for small use by up to ten people. High level: the same kinds with 100,000 people or more, or more than 100 people with access. A database that one person runs, with at most two more users, has lighter duties, unless it holds 10,000 people or more, trades in data or is under professional secrecy.
- **Requirement:** Set the level in the spec. All ordinary levels need a database definitions document, a security procedure, access by role, incident records, updated systems, and contracts with outside providers. Medium and high add an automatic access log kept for 24 months, stronger login and audits at least every 24 months. High adds a risk assessment and penetration test at least every 18 months.
- **Why:** This is the closest thing in Israeli law to a technical checklist, and it applies to small businesses too.
- **Test:** The spec states the level with its reason. Assert that access log entries have user, time, component, type and result, and that nothing deletes them before 24 months.
- **Lawyer:** For the medium and high levels.
- **Source:** https://he.wikisource.org/wiki/תקנות_הגנת_הפרטיות_(אבטחת_מידע)
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-04: Report a severe security incident immediately
- **Applies when:** A database at the medium or high level was accessed, copied, changed or blocked without permission.
- **Jurisdiction:** Israel, regulation 11(d).
- **Threshold:** High level: any unauthorised use or harm to the data. Medium level: a substantial part of the database.
- **Requirement:** Report to the Privacy Protection Authority immediately, with the steps taken. The authority may order you to tell the people affected. Telling the police or the cyber directorate does not replace this report. Put the link to the form in the breach plan (LC-09).
- **Why:** The rule names no number of hours. It says immediately.
- **Test:** The yearly exercise of LC-09 fills in the authority's form from the plan without looking anything up.
- **Lawyer:** Yes, at once.
- **Source:** https://www.gov.il/he/service/report-of-data-breach, https://he.wikisource.org/wiki/תקנות_הגנת_הפרטיות_(אבטחת_מידע)
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-05: The spam law (section 30A)
- **Applies when:** The project sends advertising to people in Israel by email, SMS, automatic call or fax.
- **Jurisdiction:** Israel, Communications Law (Telecommunications and Broadcasting), section 30A.
- **Threshold:** The first message.
- **Requirement:** Get explicit consent in advance and keep the proof. The narrow exception is for customers who gave their details in a purchase or its negotiation, were told of the use, had a chance to refuse, and get offers for a similar product. The message starts with the word "פרסומת" (in email, in the subject), and names the sender with address and contact details. It gives a simple way to refuse. An SMS may use the shorter form, with the sender's name and contact.
- **Why:** A court may award up to 1,000 NIS per message without proof of damage. The amount is up to the judge.
- **Test:** A test on the message template asserts the word at the start of the subject, the sender's details and a working removal link. Assert that removal stops the next message, and that each recipient has a stored consent or exception.
- **Lawyer:** Before using an old or bought list, and when a demand arrives.
- **Source:** https://he.wikisource.org/wiki/חוק_התקשורת_(בזק_ושידורים)
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-06: Accessibility of internet services (regulation 35)
- **Applies when:** The project offers a service, or information about one, to the public in Israel.
- **Jurisdiction:** Israel, Equal Rights for Persons with Disabilities Regulations (Service Accessibility Adjustments), regulations 35 to 35F, with Israeli Standard 5568 at level AA.
- **Threshold:** Exempt: a business that is an exempt dealer for VAT ("עוסק פטור"), a business with a very small average yearly turnover, and a service limited to registered users with up to 500 at a time. The turnover figure differs between sources (100,000 NIS in the regulation text we read, 120,000 NIS on the Kol Zchut guide), so check it. Some sites that existed before the regulations have a limited exemption up to 1,000,000 NIS.
- **Requirement:** Meet the standard at level AA (LC-17), including documents, forms and apps. Publish an accessibility statement with the adjustments made, contact details, and the coordinator's details if you must have one. Video captions are a duty for public bodies and for businesses with a turnover above 5 million NIS.
- **Why:** The duty reaches ordinary small business sites. The text gives 60 days to fix after a notice, but do not plan on that.
- **Test:** The tests of LC-17, plus an assertion that the statement is linked from every page and has a contact and a date.
- **Lawyer:** Before you rely on an exemption, and when a demand arrives.
- **Source:** https://he.wikisource.org/wiki/תקנות_שוויון_זכויות_לאנשים_עם_מוגבלות_(התאמות_נגישות_לשירות), https://www.kolzchut.org.il/he/פטור_מחובת_הנגשה_לאתרי_אינטרנט_ואפליקציות
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** partly verified
- **Open:** The small-turnover figure differs between two sources, and the official text was not opened.

### LI-07: Distance sales and cancelling
- **Applies when:** The project sells to consumers in Israel online.
- **Jurisdiction:** Israel, Consumer Protection Law, sections 13A, 13D, 14C, 14E and 14I.
- **Threshold:** Any consumer sale at a distance. Some goods are excluded, such as perishables, custom-made items and certain digital content.
- **Requirement:** Before the sale, show the business name, ID number and address, the main features, full price, delivery, warranty and the right to cancel. Send these in writing. Goods can usually be cancelled within 14 days. Refund within 14 days, and when nothing was wrong with the product the fee is at most 5 percent or 100 NIS, whichever is lower. If people can buy online, put a clear cancellation link on the home page. A cancelled subscription ends within 3 business days. For a fixed-term deal charged automatically, tell the customer 30 to 60 days before it ends.
- **Why:** Many templates written for other countries miss the home page link and the fee cap.
- **Test:** In test mode, buy, then cancel from the home page link, and assert the fee, the refund date, and that no later charge happens. Assert that the end-of-term notice is sent inside the window.
- **Lawyer:** Yes for the terms and the cancellation text.
- **Source:** https://he.wikisource.org/wiki/חוק_הגנת_הצרכן
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-08: Sending data out of Israel
- **Applies when:** Personal data from a database in Israel is stored or handled abroad, including by a cloud, email or AI provider.
- **Jurisdiction:** Israel, Privacy Protection (Transfer of Data to Databases Abroad) Regulations.
- **Threshold:** Any transfer.
- **Requirement:** Note for each provider why the transfer is allowed: similar protection in that country, consent, a contract with similar terms, or a country that receives data from the EU on the same terms. Get a written commitment from the receiver, which is usually in its data processing agreement.
- **Why:** Almost every cloud service is a transfer.
- **Test:** The provider list of LC-06 has a country and a transfer reason for every row, and a check fails on an empty one.
- **Lawyer:** For sensitive data or an unclear country.
- **Source:** https://he.wikisource.org/wiki/תקנות_הגנת_הפרטיות_(העברת_מידע_אל_מאגרי_מידע_שמחוץ_לגבולות_המדינה)
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LI-09: Investment advice and portfolio management
- **Applies when:** The project tells other people what to buy, hold or sell, sends signals, or trades for them.
- **Jurisdiction:** Israel, Regulation of Investment Advice, Investment Marketing and Portfolio Management Law, 1995.
- **Threshold:** Advice to others needs a licence, also when given through publications. An individual who serves up to five clients in a calendar year, outside a licensed firm or bank, may be exempt but still has duties.
- **Requirement:** Do not open such a feature to others before a lawyer has answered in writing (LC-16).
- **Why:** The definition is wide and covers advice given indirectly.
- **Test:** The spec holds the dated decision. Assert that no account except the owner's can reach the feature until then.
- **Lawyer:** Yes, always.
- **Source:** https://he.wikisource.org/wiki/חוק_הסדרת_העיסוק_בייעוץ_השקעות,_בשיווק_השקעות_ובניהול_תיקי_השקעות
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified
