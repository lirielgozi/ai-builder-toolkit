# Login and session rules

Load this file when the project has accounts, sessions, API tokens or single sign-on. Prefer a
well-kept auth library or provider over your own code. These rules still apply to how it is set up.

### LG-01: Limit password attempts without locking out the owner
- **Tags:** login
- **Applies when:** The app accepts passwords, PINs or any guessable secret.
- **Requirement:** Count failures per account and per trusted client IP (TR-01), and slow down with growing delays. Cap the delay, and count a device that has logged in before separately, so that a stranger who knows the username cannot block the owner. Counters live in shared storage, so a restart or a second server does not reset them. NIST allows at most 100 failures in a row. At that point turn off password login for the account, keep existing sessions, and let the owner return through reset or another factor.
- **Why:** An IP limit alone fails against many addresses. An account lock alone is a tool for locking you out.
- **Test:** Fail many times on one account from many IPs and expect a slowdown. Fail from one IP on many accounts and expect the same. Then log in as the owner from a known device or through reset and expect success. At the hard limit, expect password login to be off, an open session to work, and reset to bring the owner back. Restart the server and check that the counters are still there.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html, https://pages.nist.gov/800-63-4/sp800-63b.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-02: Limit second-factor attempts too
- **Tags:** login, mfa
- **Applies when:** The app has a second step such as an authenticator code, SMS code or recovery code.
- **Requirement:** Count wrong codes per account across sessions, and keep the count when a new login starts. After a few failures, end the half-finished login and tell the user. Every path to a session has the same limit, including mobile, API and recovery.
- **Why:** A six-digit code falls to guessing when each new login gives a fresh set of tries.
- **Test:** Enter the right password, then wrong codes up to the limit, then start a new login and continue. Expect the limit to hold. Repeat through every other login path.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-03: A one-time code works once
- **Tags:** login, mfa
- **Applies when:** The app uses authenticator, email or SMS codes, recovery codes or magic links.
- **Requirement:** After a code is accepted, refuse it, even inside its time window. For authenticator codes, store the last accepted time step per user and accept only a later one. Mark the code as used in the same database operation that accepts it. Codes expire quickly. Opening a magic link only shows a page, and the token is used when the person presses the button, since mail scanners open links.
- **Why:** RFC 6238 section 5.2 says the verifier "MUST NOT accept the second attempt". Otherwise a code that was seen or phished works a second time.
- **Test:** Use one code twice in a row and expect the second to fail. Send the same code in two parallel requests and expect exactly one success.
- **Source:** https://www.rfc-editor.org/rfc/rfc6238
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-04: MFA is required for admins and for money
- **Tags:** login, mfa, admin, money, health, cms
- **Applies when:** The app has admin users, moves money, or holds sensitive data.
- **Requirement:** Admins, people who move money, and everyone who can see other people's sensitive data must use a second factor. The server refuses those actions from a session without a second factor. Ask again before changing the password, email or MFA settings. Changing a factor needs an existing factor, and the user is told through another channel.
- **Why:** Optional MFA protects only the people who turned it on. A stolen session should not be enough to remove it.
- **Test:** As an admin with MFA not set up, call admin and money endpoints directly and expect a refusal. With a normal session, try to turn MFA off without a code and expect a refusal.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-05: Hash passwords properly and respect bcrypt's 72 bytes
- **Tags:** login
- **Applies when:** The app stores passwords itself.
- **Requirement:** Use Argon2id (at least 19 MiB of memory, 2 iterations, parallelism 1). Use scrypt if Argon2id is not available, and bcrypt with a work factor of 10 or more only for older systems. Most bcrypt versions read only the first 72 bytes, so refuse longer input and count bytes, not characters. Never feed bcrypt a joined string such as user id plus username plus password. Require at least 15 characters when the password is the only factor, and at least 8 when a second factor is always required. Allow at least 64 characters where the algorithm allows it, check new passwords against known leaked ones, and do not demand special characters or regular changes. Ask for a change only when there is a sign of a leak. With an outside login provider, check these settings there once.
- **Why:** With bcrypt, anything after byte 72 is ignored. In 2024 a login cache built on a joined string let some long usernames in without the right password. It needed several rare conditions, and the advisory lists them.
- **Test:** Read a stored hash and check its algorithm and parameters. With bcrypt, set a 73-byte password and expect a refusal, including a short password in a script that uses several bytes per letter. Check that two passwords that differ only at the end do not both work.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html, https://pages.nist.gov/800-63-4/sp800-63b.html, https://trust.okta.com/security-advisories/okta-ad-ldap-delegated-authentication-username/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-06: Do not reveal who has an account
- **Tags:** login
- **Applies when:** The app has login, sign-up, password reset or invitations.
- **Requirement:** Give the same message, status code and roughly the same timing for a known and an unknown user. Hash a dummy password when the user does not exist. Reset always says that a message was sent if the account exists.
- **Why:** A list of real accounts makes guessing and phishing easier, and for some services membership itself is private.
- **Test:** Compare status, body and headers for a known and an unknown user on each form. Time 50 requests of each and compare the medians.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html, https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-07: Random tokens, compared in constant time
- **Tags:** login, api
- **Applies when:** The app creates session ids, reset links, invitations, API keys or signatures.
- **Requirement:** Use the system's cryptographic generator (`secrets` in Python, `crypto.randomBytes` in Node) with 32 bytes. Store only a hash of long-lived tokens. Compare secrets with a constant-time function (`secrets.compare_digest`, `crypto.timingSafeEqual`).
- **Why:** `Math.random()` and `random` can be predicted. A plain comparison can leak how much of a guess was right.
- **Test:** Search the code for ordinary random functions near tokens and for `==` on secrets, and fail on a match. Check that tokens in the database are hashes.
- **Source:** https://docs.python.org/3/library/secrets.html, https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-08: Pin the JWT algorithm and check every claim
- **Tags:** login, api
- **Applies when:** The app accepts JSON Web Tokens.
- **Requirement:** The verifier has a fixed list of allowed algorithms and never picks one from the token. Check the signature, issuer, audience and expiry. One key serves one algorithm. Tokens for different jobs (session, reset, invitation) cannot stand in for each other.
- **Why:** RFC 8725 requires this because tokens with `none` or a swapped algorithm have been accepted by real systems.
- **Test:** Send a token with `alg` set to `none`, one signed with HMAC using the public key, an expired one, one with another audience, and a reset token used as a session. Expect every one to be refused.
- **Source:** https://www.rfc-editor.org/rfc/rfc8725
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-09: Logout and reset really end sessions
- **Tags:** login
- **Applies when:** The app has sessions or tokens.
- **Requirement:** Logout cancels the session on the server and closes its sockets. A password reset, an MFA change or a removed user ends all other sessions. Change the session id at login. Set both an idle and a total time limit on the server, chosen by risk: short for money and admin, longer for low-risk use. If you use stateless tokens, keep them short and keep a revocation list.
- **Why:** Deleting a cookie in the browser does nothing to a copy someone else holds.
- **Test:** Save the session cookie, log out, and replay it. Expect 401. Repeat after a password reset and after the user is disabled. Check that the id before login differs from the id after.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-10: Session cookies and cross-site requests
- **Tags:** login
- **Applies when:** The browser sends a cookie that proves who the user is.
- **Requirement:** Set `Secure`, `HttpOnly` and `SameSite=Lax` or `Strict`, with the `__Host-` prefix where possible. Keep session tokens out of `localStorage`. Use the framework's CSRF protection on every request that changes something, and check `Sec-Fetch-Site` or `Origin`. GET never changes anything. Signed webhooks are the exception to the CSRF check (SI-12).
- **Why:** Browsers attach cookies to requests that other sites start. `SameSite` helps but does not replace a CSRF check.
- **Test:** Send each state-changing request with a foreign `Origin` and no token, and expect 403. Read the `Set-Cookie` header and check the flags.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html, https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-11: Safe password reset
- **Tags:** login
- **Applies when:** Users can reset a password or recover an account.
- **Requirement:** The link holds a random token (LG-07) that is tied to one user, works once and expires soon. Build the link from a configured address, never from the `Host` header. Opening the link only shows a page, and the token is used when the person sends the form. Limit requests per account and per IP. A reset does not skip or remove MFA.
- **Why:** Reset is a second way in. If it is weaker than login, it is the login.
- **Test:** Use a link twice and expect a failure. Request a reset with a forged `Host` header and check the address in the email. Reset the password of a user with MFA and expect the second step to still be asked.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-12: Single sign-on keyed on the subject id
- **Tags:** sso
- **Applies when:** The app has "Sign in with ...", OpenID Connect or SAML.
- **Requirement:** Use a maintained library. Identify the user by issuer plus subject id (`iss` and `sub`), never by an email claim. Check the signature, issuer, audience, expiry and nonce. For SAML, check that the signature covers the assertion you actually read, using a key you stored, and check audience, destination and time. Link to an existing account only after its owner proves control of it.
- **Why:** OpenID Connect says that only `iss` plus `sub` is a stable identifier. An email can be reused or changed. CVE-2024-45409 in ruby-saml (critical, fixed in 1.12.3 and 1.17.0) let an attacker log in as anyone.
- **Test:** Sign in from a second identity with the same email and expect no access to the first account. Send an unsigned assertion, one with a second unsigned assertion added, and one for another audience. Expect refusals. Check the library version against known advisories.
- **Source:** https://openid.net/specs/openid-connect-core-1_0.html, https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html, https://github.com/advisories/GHSA-jw9c-mfg7-9rx2
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### LG-13: One spelling per username
- **Tags:** login
- **Applies when:** Users choose names, or log in with an email or a username.
- **Requirement:** Turn each name into one standard form before storing and comparing it (RFC 8265: width mapping, lower case, NFC, then refuse characters that are not allowed). Put the unique index on that form. Use the same function at sign-up, login, reset and invitation.
- **Why:** Two names that look the same but differ in bytes can become two accounts, or let one person reset another's.
- **Test:** Sign up with a name, then try the same name in capitals, in full-width letters and in decomposed accents. Expect "already taken" each time.
- **Source:** https://www.rfc-editor.org/rfc/rfc8265
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
