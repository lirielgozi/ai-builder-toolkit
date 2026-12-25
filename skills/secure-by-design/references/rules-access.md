# Access control rules

Who may reach what. Load this file for every project that has a server, an API or a database the
browser can reach.

### AC-01: Deny by default, with an exact public allowlist
- **Tags:** login, api, admin
- **Applies when:** The app has any page, API route, file or socket that is not meant for everyone.
- **Requirement:** One gate runs before routing and refuses every request without a valid session. Public routes are listed by exact method and path. Avoid prefix, suffix and "contains" matches, because each one lets in more than was meant. If a static folder must match by prefix, it holds only public files.
- **Why:** A new route is then private until someone chooses to open it. With a list of protected routes, the one you forgot is open.
- **Test:** Add a throwaway route in the test app without touching the allowlist and request it with no session. Expect 401 or a redirect to login.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-02: The gate and the router use the same path
- **Tags:** login, api, server
- **Applies when:** Access decisions look at the request path, in the app, in middleware or in a proxy.
- **Requirement:** Parse the target once, decode it once, normalise it once, and give that one value to both the gate and the router. Refuse a path that is still ambiguous: leftover dot segments, `%2e`, a backslash, an encoded slash (`%2f`, `%5c`), double encoding, a null byte or an empty segment. Do not count on the proxy to clean the path, because nginx `proxy_pass` without a URI part forwards it as the client sent it.
- **Why:** If the gate sees a public path and the router resolves the same text to a private one, login is skipped although every login feature works.
- **Test:** For each private route, send raw requests that wrap it in a public prefix: `/public/../private`, `/public/%2e%2e/private`, `/public/..%2fprivate`, `/public\..\private`, `//private` and double-encoded forms. Use a raw socket or `curl --path-as-is`, since most clients tidy the path first. Expect 400, 401 or 404 and never the private content. Run it against the app directly and through the proxy.
- **Source:** https://nginx.org/en/docs/http/ngx_http_proxy_module.html, https://nginx.org/en/docs/http/ngx_http_core_module.html, https://www.rfc-editor.org/rfc/rfc3986
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-03: A test walks every route without a session
- **Tags:** login, api, admin
- **Applies when:** The app has a login.
- **Requirement:** A test reads the route list from the running router (not from a hand-written list), calls every method and path with no session, and compares the ones that answer with the allowlist. Include sockets, file downloads, API docs, health and metrics pages.
- **Why:** This is the test that catches a login that can be skipped. Tests of the login form pass even when the rest of the app ignores the login.
- **Test:** The test itself is the check. Prove it works by opening one private route on purpose and watching the test fail. It must also fail when it finds zero routes.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-04: Check the object, not only the login
- **Tags:** login, api, personal-data
- **Applies when:** A request names a record by id, slug, file name or any other key.
- **Requirement:** Every read, change, delete, export and download checks on the server that this user may touch this record. Take the owner from the session, never from the request body or URL. A long random id is not a permission.
- **Why:** Changing a number in a URL is the easiest attack there is, and a logged-in stranger passes every login check.
- **Test:** Create users A and B. As B, call each endpoint with A's ids, for every method and for nested ids and bulk lists. Expect 403 or 404 and no change in the database.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-05: Tenants stay apart at every layer
- **Tags:** tenants, api
- **Applies when:** Several customers, teams or households share one system.
- **Requirement:** The tenant comes from the session. Queries, cache keys, files, search indexes, queues and logs carry it, and a missing tenant means refuse. With pooled connections, set the tenant per transaction. The database role that serves requests must not be a superuser or a role that bypasses row policies.
- **Why:** One query without the filter, or one shared cache key, shows a customer another customer's data.
- **Test:** Run the same requests for two tenants over reused connections and with a warm cache. Expect no value from the other tenant. Fail the build if the request role is superuser or has `BYPASSRLS`.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-06: Row-level security where the browser reaches the database
- **Tags:** browser-db
- **Applies when:** The browser or mobile app talks to the database through a public key (Supabase and similar services).
- **Requirement:** Turn on row-level security for every table in an exposed schema, write a policy per operation, and remove grants the public roles do not need. Views run with their owner's rights by default, so create them with `security_invoker = true` (Postgres 15 or later) or keep them out of the exposed schema. The service key stays on the server.
- **Why:** The public key is in every visitor's browser. Without row policies, that key reads the table. A view can quietly bypass policies that are correct on the table.
- **Test:** With only the public key and no user, then as user B, try to select, insert, update and delete in every exposed table, view and function. Compare with an explicit list of what is meant to be public. Fail if any exposed table has row-level security off.
- **Source:** https://supabase.com/docs/guides/database/postgres/row-level-security
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-07: Admin, debug and test routes are not in production
- **Tags:** admin, api, deploy
- **Applies when:** The project has admin pages, API docs, debug tools, seed or reset endpoints, or test logins.
- **Requirement:** Test and debug routes are left out of the production build, not hidden behind a flag a request can set. Admin routes need an admin role checked on the server, plus MFA (LG-04), and ideally a private network.
- **Why:** These routes are built to skip rules. Features left in "just in case" are attack surface.
- **Test:** Start the app with the production configuration, list its routes, and fail if any debug, seed, test or docs route is there. Call admin routes as a normal user and expect 403.
- **Source:** https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-08: The server decides, the screen only shows
- **Tags:** login, api, payments
- **Applies when:** The interface hides or disables things by role, plan, price or step in a process.
- **Requirement:** Every permission, price, quota and step order is checked again on the server. Fields a user may not set (role, owner, price, verified) are ignored or refused when they appear in a request.
- **Why:** Anyone can call the API without your screen.
- **Test:** Call the API directly as a low-privilege user for each hidden action, and add `role`, `owner` and `price` fields to normal updates. Expect a refusal and unchanged data.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### AC-09: A valid session can only do limited damage
- **Tags:** money, admin, automation, login
- **Applies when:** A logged-in user can move money, place orders, delete a lot, export everything or change safety settings.
- **Requirement:** The server holds hard limits per action and per day, for example the largest amount, the number of deletes or the size of an export. Going above one, or changing the limit itself, needs a fresh second factor for that exact action, shows what will happen, and tells the user through another channel. Raising a limit takes effect after a delay. This also holds when there is only one user.
- **Why:** MFA at login (LG-04) does not help once a session is stolen or a tired owner types an extra zero.
- **Test:** With a valid session, call the API directly above each limit, with many small actions that add up to more than the limit, and with a code that was issued for another amount. Expect refusals and an alert.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
