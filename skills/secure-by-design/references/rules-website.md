# Website rules

What a plain website needs: marketing site, portfolio, small business, landing page. These rules
also apply to the public pages of an app. For a site with no login, start from
[site-path.md](site-path.md). It picks the few rules that need a decision, and its launch checklist has
smaller tests that replace the ones below.

### WS-01: A contact form that spam cannot use
- **Tags:** form
- **Applies when:** The site has a contact, quote, booking or newsletter form.
- **Requirement:** The recipient address is fixed on the server. The visitor's address goes in Reply-To, never in From, and line breaks are refused in every header field. Check types and lengths on the server (that is IN-01 for a single form) and limit sends per IP and per day (SI-06). Start with a hidden trap field, and add a bot check only if spam arrives. A bot check counts only when the server verifies its token. Keep a copy of each message, or an alert on failure, so that a broken mail service does not lose customers silently. The notice and consent texts are in LC-02 and LC-07.
- **Why:** An open form becomes a spam relay and hurts the domain's reputation. A form that fails silently costs real business and nobody notices.
- **Test:** Post straight to the endpoint with a second recipient, a line break in the name, a filled trap field, and many times in a row. Expect refusals. If a bot check is on, also try no token and a used one. Send one real message through the live form after each deploy and confirm that it arrives. Break the mail key in a test environment and expect a visible error and an alert.
- **Source:** https://developers.cloudflare.com/turnstile/get-started/server-side-validation/, https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### WS-02: The domain and DNS are owned and locked
- **Tags:** site, domain
- **Applies when:** The project has its own domain.
- **Requirement:** The domain is registered in the owner's or the client's name, in an account with MFA that at least two trusted people can recover. Turn on auto-renew and the transfer lock, with a payment method that stays valid. Keep a list of DNS records and what each is for. Delete a record before you delete the service it points to.
- **Why:** Whoever controls the domain controls the site and all its email. A record that points at a service you closed lets a stranger open that service and publish on your subdomain.
- **Test:** A scheduled check lists every DNS record, fails on one that points to a service that answers "no such site", and warns 30 days before the domain or certificate ends. Record a dated look at the MFA, renewal and lock settings.
- **Source:** https://www.ncsc.gov.uk/guidance/managing-public-domain-names, https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### WS-03: Email from the domain is authenticated
- **Tags:** site, domain, email
- **Applies when:** The project has its own domain, even if it never sends email.
- **Requirement:** Set SPF and DKIM for every service that sends as the domain, and a DMARC record. Start DMARC with `p=none` and read the reports, then move to `quarantine` and `reject`. A domain that sends no email publishes `v=spf1 -all`, a DMARC reject policy an empty DKIM key and, where the DNS host allows it, a null MX record.
- **Why:** Without these, anyone can send as you, and your real mail lands in spam. Gmail wants SPF or DKIM from every sender, and all three from those who send more than 5,000 messages a day to Gmail.
- **Test:** Query the DNS records in CI and check them against the list of sending services. Send a message from each service to a test mailbox and read "pass" for SPF, DKIM and DMARC in its headers.
- **Source:** https://support.google.com/a/answer/81126, https://dmarc.org/overview/, https://www.gov.uk/guidance/protect-domains-that-dont-send-email
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### WS-04: Third-party scripts are few and known
- **Tags:** site, analytics
- **Applies when:** A page loads any script, font, map, video, chat box or pixel from another company.
- **Requirement:** Keep a list of each one with its purpose, owner and what data it gets. Remove what nobody uses. Host libraries and fonts yourself where the licence allows (LC-05). Scripts that must come from outside and do not change get an integrity hash. Load maps and videos on click. Limit who can publish in the tag manager, and review its changes like code. What needs consent is in LC-03.
- **Why:** An outside script can do anything on your page, including reading a form, and its owner can change it at any time.
- **Test:** A browser test loads each page before any consent and compares every outside request with the list. It fails on an unknown host, or on an outside script tag without an integrity hash that is not marked as an exception.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html, https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/SRI
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### WS-05: The CMS and its plugins stay updated
- **Tags:** cms
- **Applies when:** The site runs WordPress or another content system with plugins and themes.
- **Requirement:** Turn on automatic security updates and name the person who looks at them each month. Install few plugins, from the official directory or a known company, and delete unused ones instead of only turning them off. Admin accounts have MFA, no shared logins and no user called "admin". Turn off file editing in the dashboard. If nobody will maintain it, choose a static site or a managed host instead.
- **Why:** Automated attacks look for known holes in old plugins. The site does not need to be interesting to be hit.
- **Test:** A monthly job lists versions and fails on an outdated or unused plugin. Restore the latest backup to a staging copy and run an update there first. Try the admin login without MFA and expect a refusal.
- **Source:** https://developer.wordpress.org/advanced-administration/security/hardening/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### WS-06: Only the site is published
- **Tags:** site, deploy
- **Applies when:** The project publishes files or previews to a host.
- **Requirement:** Deploy a build folder, never the repository. No `.git`, `.env`, backups, database dumps, drafts, source maps with private code or unused admin pages are reachable. Preview and staging copies need a login. Do not rely on `robots.txt` to hide anything, because it is a public list. Remove author, location and history data from published documents and photos.
- **Why:** Everything in the publish folder is public, linked or not, and `robots.txt` tells a curious visitor where to look.
- **Test:** List the build output in CI and fail on a file type that is not expected. After a deploy, request `/.git/config`, `/.env`, `/backup.zip` and the preview address with no login, on your own site, and expect 404 or a login.
- **Source:** https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/04-Review_Old_Backup_and_Unreferenced_Files_for_Sensitive_Information/, https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Robots_txt
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
