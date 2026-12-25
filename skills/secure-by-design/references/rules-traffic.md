# Traffic rules

What arrives over the network and how the server answers.

On a managed host (Netlify, Vercel, Cloudflare and similar), TR-03, TR-04 and TR-06 are the host's
job. Say so in one line of the spec, and keep TR-07 for every site. With your own server, proxy or
socket, all of them are yours.

### TR-01: Rate limits use a client IP you can trust
- **Tags:** server, api, login
- **Applies when:** The app limits, blocks or logs by IP address, or sits behind a proxy or CDN.
- **Requirement:** Write down how many proxies you run, and take the client address from the right side of `X-Forwarded-For` by that count or by a list of proxy addresses. Ignore the left side, which the client writes. The app port must not be reachable except through the proxy. Limit by user as well as by IP.
- **Why:** If the limit trusts the first address in the header, an attacker sends a new one each time and is never limited.
- **Test:** Send many requests, each with a different forged `X-Forwarded-For`, and expect the limit to trigger. Try the app port from outside and expect no connection.
- **Source:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-02: WebSockets check origin and login
- **Tags:** websockets
- **Applies when:** The app uses WebSockets.
- **Requirement:** At the handshake, check `Origin` against an exact list and check the session. Check permission again for each message that reads or changes something. Set a maximum message size, a message rate and a connection limit. Close the socket on logout and when the session ends.
- **Why:** Browsers send cookies with the handshake, so another site can open a socket as your user. The HTTP gate often does not cover sockets.
- **Test:** Connect with no session and with a foreign `Origin`, and expect a refusal. Connect, log out, and expect the socket to close. Send an oversized message and a broken one, and expect the server to stay up.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-03: A strange request never crashes the server
- **Tags:** server, websockets
- **Applies when:** The project runs its own server process.
- **Requirement:** A missing, repeated or broken `Host` header, URL, cookie, encoding or JSON body gets a 400. Every parser that can throw is inside error handling, including code that runs before the framework (upgrade handlers, custom servers). In Node, `new URL()` throws on bad input, so use `URL.canParse()` or catch it, and do not build the base from the `Host` header.
- **Why:** One bad request that ends the process takes the service down for everyone, with no login needed.
- **Test:** Over a raw socket, send no `Host`, two `Host` lines, `Host: [`, the target `//`, a broken percent code and a cut-off JSON body. After each, expect a 4xx and a healthy answer to a normal request from the same process id.
- **Source:** https://www.rfc-editor.org/rfc/rfc9112, https://nodejs.org/api/url.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-04: Proxy and app agree where a request ends
- **Tags:** server
- **Applies when:** A proxy, load balancer or CDN stands in front of the app.
- **Requirement:** Keep both sides patched. Refuse requests that carry both `Transfer-Encoding` and `Content-Length`, or a broken length, and close the connection. Do not write your own HTTP parser.
- **Why:** When two servers disagree on where a request ends, an attacker can hide a second request inside the first and get past the front one.
- **Test:** In a local copy of the setup, send a request with both headers and expect 400 or a closed connection. Compare the proxy and server versions with their security advisories. Never try this on a system you do not own.
- **Source:** https://www.rfc-editor.org/rfc/rfc9112
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-05: Private answers are never cached for others
- **Tags:** login, cache
- **Applies when:** A CDN, proxy or framework cache stores responses.
- **Requirement:** Send `Cache-Control: no-store` on private or per-user answers. Cache only what is truly the same for everyone. Any header that changes the answer is part of the cache key or is ignored, `X-Forwarded-Host` included.
- **Why:** A shared cache can show one user's page to another, or keep serving a page an attacker shaped.
- **Test:** Load a private page as A, then the same URL with no session through the CDN, and expect no private content. Send a forged `X-Forwarded-Host`, then a normal request, and check that the forged value does not come back.
- **Source:** https://portswigger.net/web-security/web-cache-poisoning, https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-06: HTTP/2 only on a server patched for the reset attacks
- **Tags:** server
- **Applies when:** The proxy or server speaks HTTP/2.
- **Requirement:** Run a version that its vendor lists as fixed or not affected for Rapid Reset (CVE-2023-44487) and MadeYouReset (CVE-2025-8671), and look for newer HTTP/2 advisories at each refresh. Keep the vendor's stream and reset limits on, but do not count on the limit of concurrent streams alone.
- **Why:** These flaws let a few machines overload a server. Rapid Reset was used in real attacks from August 2023. In MadeYouReset the server itself resets the stream, which the stream limit does not count.
- **Test:** Print the proxy version in the deploy pipeline and fail if it is older than the vendor's fixed version. Confirm which component really ends HTTP/2, since it is often the CDN.
- **Source:** https://www.cisa.gov/news-events/alerts/2023/10/10/http2-rapid-reset-vulnerability-cve-2023-44487, https://www.kb.cert.org/vuls/id/767506
- **Last checked:** 2026-12-25
- **Review every:** 90 days
- **Status:** verified

### TR-07: HTTPS everywhere, with security headers
- **Tags:** site, api
- **Applies when:** The project serves web pages or an API over the internet.
- **Requirement:** Redirect HTTP to HTTPS and send `Strict-Transport-Security`, starting with a short time and raising it once every subdomain works on HTTPS. Send `X-Content-Type-Options: nosniff`, a `Referrer-Policy`, `frame-ancestors`, and a `Permissions-Policy` that turns off what you do not use. Remove version headers. CORS names exact origins, and never reflects any origin together with credentials.
- **Why:** Each header closes a known browser hole at almost no cost. A long HSTS time set too early can lock users out of a subdomain.
- **Test:** Request a page, an API answer, an error page and a static file, and assert the headers on each. Send a foreign `Origin` and expect no CORS permission in the answer.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-08: A Content Security Policy that fits how the page is built
- **Tags:** site, user-content, login
- **Applies when:** The project serves HTML that shows any data from users or third parties.
- **Requirement:** For pages built per request, use a policy with a new nonce per response, and do not cache those pages. For static or cached pages, use hashes of the inline scripts, or no inline scripts at all, instead of a nonce. In both cases set `object-src 'none'` and `base-uri 'none'`, with no `unsafe-inline` for scripts. Start in report-only mode, fix what breaks, then enforce. It is a second layer after output encoding (IN-03).
- **Why:** When one injected script slips through, the policy can stop it from running. A nonce in a cached page repeats, and then it protects nothing.
- **Test:** Assert that the header is present and enforcing, and that an added inline script does not run in a browser test. For pages built per request, assert that two responses have different nonces.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-09: Every endpoint has a cost limit
- **Tags:** api, server, spending
- **Applies when:** The app answers public or logged-in requests that use time, memory, storage or a paid service.
- **Requirement:** Set a rate limit, a time limit, a page size cap and a body size cap (IN-02). Put tighter limits on expensive actions such as search, export, sign-up, image work and anything that calls a paid API (SI-06).
- **Why:** Without limits, one user or script can slow the service or run up the bill.
- **Test:** Call each expensive endpoint above its limit and expect 429. Ask for a page of one million records and expect the cap.
- **Source:** https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### TR-10: Error answers say little
- **Tags:** api, server
- **Applies when:** The project returns errors to a browser or API client.
- **Requirement:** Production answers carry a short message and a reference id. Stack traces, queries, file paths and versions go to the server log only. Debug mode is off in production.
- **Why:** Details in an error page tell an attacker what you run and where to push.
- **Test:** Force an unhandled error with the production configuration and assert that the body has no stack trace, path or library name.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
