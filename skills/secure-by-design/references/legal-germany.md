# Germany

Load this file when the project targets people in Germany, or the business is there. Read
[legal-common.md](legal-common.md) and [legal-eu-uk.md](legal-eu-uk.md) first. Cookies and other
device storage are in LE-03. The law texts are from the official site of the Ministry of Justice.

### LD-01: A page that says who you are (Impressum)
- **Tags:** germany, site
- **Applies when:** A business offers a website or online service aimed at Germany.
- **Jurisdiction:** Germany, Digital Services Act of Germany (DDG), section 5.
- **Threshold:** Digital services offered in the course of business, usually for payment. The text names no exemption for small size.
- **Requirement:** A page called "Impressum", easy to spot and one click away from every page. It shows the name and postal address, the legal form and who represents a company, an email address and a way to make direct contact, the register and number, the VAT id if there is one, and the supervising authority or professional body for a regulated job.
- **Why:** Templates from other countries do not have it, and one page is enough.
- **Test:** A browser test finds the link on every page and in the app. Compare the page with the list above. Write to the address and get an answer.
- **Lawyer:** For a regulated profession, or a business outside the EU that is not sure if it must have one.
- **Source:** https://www.gesetze-im-internet.de/ddg/__5.html
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LD-02: A cancel button for subscriptions
- **Tags:** germany, consumers, subscriptions
- **Applies when:** Consumers can sign up for a paid continuing contract on a website in Germany.
- **Jurisdiction:** Germany, Civil Code (BGB), section 312k. Financial services are excluded.
- **Threshold:** The first consumer contract. Contracts with businesses only are outside this rule.
- **Requirement:** A button labelled "Verträge hier kündigen", always available and easy to reach. It leads straight to a page that asks for the kind of cancellation, the person, the contract, the end date and where to confirm, with a second button "jetzt kündigen". The person can save the notice with its date and time, and gets a confirmation by email at once. This is not the withdrawal button of LE-06. A shop with subscriptions may need both.
- **Why:** Without a correct button, the law lets the consumer end the contract at any time without notice.
- **Test:** In test mode, cancel without logging in, and assert the two labels, the fields, the saved notice, the email with date and time, and that no later charge happens.
- **Lawyer:** Yes for the contract terms.
- **Source:** https://www.gesetze-im-internet.de/bgb/__312k.html
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### LD-03: When a data protection officer is needed
- **Tags:** germany, personal-data, health
- **Applies when:** The project falls under the GDPR and the business is established in Germany, or a lawyer says that German law applies to it.
- **Jurisdiction:** Germany, Federal Data Protection Act (BDSG), section 38, on top of GDPR Article 37.
- **Threshold:** At least 20 people who regularly handle personal data by computer. At any size, when a risk assessment is required (LC-19), or when data is handled commercially to pass on or for market research.
- **Requirement:** Write in the spec whether an officer is needed and why. If yes, appoint one, inside or outside the company, and name the contact in the privacy policy.
- **Why:** A two-person company with health data can need one, which surprises people who only know the number 20.
- **Test:** The spec holds the dated decision. A yearly check compares the number of people and any new risk assessment with the threshold.
- **Lawyer:** Yes when health or other sensitive data is involved.
- **Source:** https://www.gesetze-im-internet.de/bdsg_2018/__38.html, https://gdpr-info.eu/art-37-gdpr/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified
