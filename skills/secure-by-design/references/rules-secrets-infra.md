# Secrets, infrastructure, spending and payments rules

Applies to every project that is deployed, holds a key, or can cost money.

### SI-01: No secrets in the repo, the browser or the logs
- **Tags:** site, api, deploy, server
- **Applies when:** The project uses any key, password, token or connection string.
- **Requirement:** Secrets live outside the code. Git ignores every `.env` file, and the repository holds only an example file with empty values. Production prefers a secrets manager. A value that is put into a frontend bundle at build time (`NEXT_PUBLIC_`, `VITE_` and similar) is public, whatever file it came from. Keep secrets out of images, logs, error reports and infrastructure state too. Terraform writes ordinary secret values and generated keys into its state and plan files as plain text, also when they are marked sensitive. Use its ephemeral or write-only values, and keep state remote, encrypted, with few readers and out of git. Turn on secret scanning and push protection. A secret that was ever committed is replaced, not just deleted.
- **Why:** Anyone can read the bundle, and git history keeps what you removed. Moving a key to an environment variable hides nothing if the build then copies it into the page.
- **Test:** Scan the full git history and the built frontend files with a secret scanner in CI. Put a marker value in each server secret, build, and search the output for it. Run `git check-ignore .env`. Trigger errors and search the logs. Search the state file for known secret names, and print only the names.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html, https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection, https://vite.dev/guide/env-and-mode, https://developer.hashicorp.com/terraform/language/manage-sensitive-data
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-02: Encrypt with integrity, and keep keys separate
- **Tags:** api, personal-data, health
- **Applies when:** The project encrypts data or stores third-party credentials.
- **Requirement:** Use an authenticated mode such as AES-GCM from a known library, with a new nonce each time. Each purpose has its own key, so the encryption key is not the session secret. Keep the key away from the data it protects. Store a key version, so that keys can be changed.
- **Why:** With one key for everything, one leak opens everything, and changing the session secret would destroy the stored data.
- **Test:** Change one byte of stored data and expect decryption to fail. Change the session secret and check that stored credentials still open. Encrypt the same text twice and expect different results.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-03: Admin doors are not open to the internet
- **Tags:** server, containers
- **Applies when:** The project has a server, database, cache, container host, or a monitoring or admin screen.
- **Requirement:** Only the web ports are public. SSH, remote desktop, databases, caches, Docker, dashboards and metrics are reached through a VPN, a private network or the cloud's session tool, with MFA. Write the open ports down in code. Check IPv6 and any port that a container publishes past the firewall.
- **Why:** Open remote access is a common way in for ransomware. The source names remote desktop, and the same reasoning covers the other admin doors.
- **Test:** Compare the firewall rules and published ports in the code with an allowed list, in CI. With the owner's yes, scan your own public address from outside and expect only the web ports.
- **Source:** https://www.cisa.gov/stopransomware/ransomware-guide
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-04: Spending limits and billing alerts
- **Tags:** site, spending, ai
- **Applies when:** The project uses a cloud, a host that charges by traffic, or any paid API.
- **Requirement:** Set a hard cap wherever the provider has one, and alerts at several levels everywhere. Know which one you have, because an alert does not stop anything, and even a cap can act late. AWS Budgets data refreshes up to three times a day. On Vercel, a budget stops spending only when "pause production deployments" is turned on, and then a few minutes late. Decide in the spec what turns off when the cap is reached.
- **Why:** An attack or a bug spends your money until something stops it. In 2024 the owner of one static site reported a $104,500 hosting bill after an attack. The host waived it after the story spread.
- **Test:** Keep caps and alerts in code, or record a dated screenshot. Lower an alert below today's spending once and check that the message arrives. Simulate the "cap reached" error and check that the project fails politely.
- **Source:** https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html, https://vercel.com/docs/spend-management, https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/, https://answers.netlify.com/t/netlify-billing-horror-story/113392
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### SI-05: Third-party keys can do as little as possible
- **Tags:** money, messages, api
- **Applies when:** The project holds API keys for services that move money, send messages or read private data.
- **Requirement:** Create one key per environment and per job, with only the rights that job needs. For financial accounts, turn withdrawals and transfers off. Limit the key to your server's IP addresses where the service allows it. Give it an end date and write down how to replace it. Test keys never reach production, and the reverse.
- **Why:** If the key leaks, its rights are the size of the damage.
- **Test:** In the provider's test environment, call an action the key should not have and expect the provider to refuse. Call from another address and expect a refusal. Practise replacing the key once.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-06: Limit SMS, email and AI calls
- **Tags:** form, messages, email, ai, spending
- **Applies when:** A visitor's action makes the project send a message or call a paid model.
- **Requirement:** Limit per user, per IP, per destination and per day for the whole app. For SMS, allow only the countries you serve and slow down numbers that share a prefix. Ask for a login or a bot check before the paid step where you can.
- **Why:** In SMS pumping, bots request codes to numbers that earn them money. Forms that send email become spam tools.
- **Test:** With a stub provider, request a code repeatedly to one number, to a run of numbers in a row, and to a country that is not allowed. Expect refusals, and check that no message was sent. Reach the daily cap and expect a stop and an alert.
- **Source:** https://www.twilio.com/docs/verify/preventing-toll-fraud, https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-07: Dependencies are scanned from day one
- **Tags:** dependencies
- **Applies when:** The project uses any package, action or base image.
- **Requirement:** This rule is about what you build in. The build machine is in SI-13. Commit the lockfile and install from it exactly. Scan on every pull request and on a schedule, because new flaws appear in old code. Fix first what is known to be exploited or can be reached by outside input. Before adding a package, check that its name is right and that it is maintained.
- **Why:** Most of the code you ship was written by others.
- **Test:** CI fails on a reachable high or critical flaw that has a fix. Add a package with a known flaw on a test branch and check that CI goes red.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html, https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-08: Supported runtimes and pinned images
- **Tags:** server, containers, dependencies
- **Applies when:** The project runs on a language runtime, an operating system, a database or a container image.
- **Requirement:** Use versions that still get security fixes, and note the end date in the spec. Pin images by version and digest, with a bot that proposes updates. What a container may do is in SI-14. No secrets in build steps. On the last-checked date, the supported long-term lines of Node were 22, 24 and 26.
- **Why:** After the end date, new flaws are never fixed. An image tag can change under you without a sign.
- **Test:** CI prints runtime versions and compares them with their end dates. Fail on an image without a digest.
- **Source:** https://nodejs.org/en/about/previous-releases, https://docs.docker.com/build/building/best-practices/
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### SI-09: Backups that were restored at least once
- **Tags:** site, database
- **Applies when:** Losing the project's data or content would matter.
- **Requirement:** State two targets in the spec: how much recent data you can afford to lose (recovery point) and how long you can be down (recovery time). The backup schedule follows from them, so "nightly" is an example and not a standard. Backups run automatically, are encrypted, and have a copy off the server that the production account cannot delete. Restore on a schedule. If the project acts by itself, restore with that switched off first (RE-15).
- **Why:** Ransomware looks for backups and deletes the ones it can reach, and a backup on the same server dies with it. Until someone restores a backup, nobody knows that it works.
- **Test:** Restore the latest backup into an empty system, run the project against it, compare counts, and time it against the recovery target. Alert when the newest backup is older than the recovery point. Try to delete a test backup with the production credentials and expect a refusal.
- **Source:** https://www.cisa.gov/stopransomware/ransomware-guide, https://csrc.nist.gov/glossary/term/recovery_point_objective, https://csrc.nist.gov/glossary/term/recovery_time_objective
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-10: An audit log you can trust
- **Tags:** login, admin, money, personal-data
- **Applies when:** The project has logins, admins, money or personal data.
- **Requirement:** Record login success and failure, refused access, admin actions, permission changes and exports, with who, what, when and the trusted IP (TR-01). Write structured lines, strip line breaks, and never log passwords, tokens or card data. The app can add to the log but not change it. Alert on what matters, and set how long it is kept. General app logs are in RE-09.
- **Why:** After an incident this is the only way to know what happened. A forged IP in the log points at the wrong person.
- **Test:** Perform each event and assert its log line. Send a forged `X-Forwarded-For` and a name with a line break, and check that neither fools the log. Search the log for a marker password.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-11: Card data never touches your server
- **Tags:** payments
- **Applies when:** The project takes payments.
- **Requirement:** Use the provider's hosted page or fields. Store only what the provider returns as safe, such as the last four digits. Set the amount on the server from your own price list.
- **Why:** Handling card numbers yourself can bring more than 300 security controls under PCI DSS.
- **Test:** Watch the checkout's network traffic in test mode and assert that no card number goes to your domain. Change the amount in the browser and expect the server's price to be charged.
- **Source:** https://docs.stripe.com/security/guide
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-12: Webhooks are verified, and each one takes effect once
- **Tags:** payments, webhooks
- **Applies when:** Another service calls the project to report a payment or an event.
- **Requirement:** Check the signature on the raw body with a constant-time compare, and refuse old timestamps. Store the event in a queue or table under its unique event id, then answer 2xx quickly. Mark it as done only in the same transaction as its effect, so a failed event is tried again and a finished one is ignored. Do not rely on order. The webhook route is exempt from the CSRF check of LG-10, because the signature replaces it. Grant access or ship only after a verified event, not when the browser returns to the "thank you" page.
- **Why:** The address is public, so without a check anyone can report a payment that never happened. And if an id is saved as handled before the work is done, one failure loses a paid order for good.
- **Test:** Send an event with no signature, a wrong one, a changed body and an old timestamp, and expect refusals. Send a valid event twice and expect one effect. Make processing fail once, send the event again, and expect the effect exactly once. Open the success page without paying and expect no access.
- **Source:** https://docs.stripe.com/webhooks
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-13: The build and deploy machine is guarded like production
- **Tags:** deploy, ci
- **Applies when:** A pipeline or runner builds, tests or deploys the project.
- **Requirement:** The pipeline gets short-lived cloud access (OIDC) instead of stored long-lived keys, and only the rights of that job. The default token is read-only. Outside actions are pinned to a full commit hash. Tools that are downloaded have a fixed version and a checked checksum, never "latest". Self-hosted runners do not serve public repositories, are not shared with production work, and start clean for each job where possible. Code from a stranger's pull request never runs with secrets.
- **Why:** Whoever controls the pipeline can put code into production and read every deploy key, without touching the app.
- **Test:** Fail the pipeline on an action without a commit hash, a download without a checksum, a stored cloud key and a write-all token. From a test pull request, try to print a secret, and expect nothing.
- **Source:** https://docs.github.com/en/actions/reference/security/secure-use, https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### SI-14: Containers get no power over the host
- **Tags:** containers
- **Applies when:** The project runs in containers, including monitoring and log collectors.
- **Requirement:** Containers run as a normal user, not root, with all capabilities dropped and only the needed ones added, and with `no-new-privileges`. No container is privileged. None mounts the Docker socket. A read-only mount of the socket does not help, since the Docker API behind it still accepts changes. A tool that needs container data gets a filtering proxy or another way.
- **Why:** Access to the Docker socket equals root on the host, so one flaw in a helper tool gives away the whole server.
- **Test:** Read the compose or cluster files in CI and fail on `privileged`, a socket mount, a missing user or added capabilities that are not on a reviewed list. In a running container, check that the user is not root.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html, https://docs.docker.com/build/building/best-practices/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
