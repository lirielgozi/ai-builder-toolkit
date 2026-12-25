# Input and upload rules

Everything a user, a file, another service or a URL sends in. Load this file for any project that
accepts input. The GraphQL, XML and upload rules apply only where those exist.

### IN-01: Check every input on the server against a schema
- **Tags:** api, form
- **Applies when:** The project accepts a body, query, header, path part, message or file from outside.
- **Requirement:** Each endpoint has a schema with types, allowed values, lengths, number ranges and list sizes. In requests from your own clients, unknown body fields are refused. In webhooks, answers from other services, query strings and headers, unknown fields are ignored and never stored or passed on, because a provider may add one and links carry tracking parameters. Bad input is refused with a clear error, not repaired. Check the meaning too, for example that an end date follows a start date.
- **Why:** Browser checks are for comfort only, since anyone can call the API directly.
- **Test:** For each of your own endpoints, send the wrong type, a missing field, an extra body field, a too-long string, a negative number and a huge list. Expect 400 or 422 and never 500. Send a webhook with a new field and a link with `utm_source`, and expect both to work.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html, https://docs.stripe.com/webhooks
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-02: Cap the body size before parsing
- **Tags:** api, uploads
- **Applies when:** The project accepts request bodies, messages or files.
- **Requirement:** Set a small default cap at the proxy and in the app, and raise it only on the upload route. Pick each cap from what real users send, since there is no standard number. Count bytes as they arrive, not only the `Content-Length` header. Cap JSON depth where the parser allows it.
- **Why:** A schema check runs after parsing, so it cannot save a server that already ran out of memory.
- **Test:** Send a body over the cap, once with a length header and once chunked without one. Expect 413 and steady memory.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html, https://nginx.org/en/docs/http/ngx_http_core_module.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-03: Encode output, sanitise user HTML
- **Tags:** user-content, ai
- **Applies when:** The project shows text, links or HTML that came from users or other services.
- **Requirement:** Let the framework escape by default. Avoid `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `eval` and similar. If users may write HTML or Markdown, clean the final HTML with a maintained sanitiser such as DOMPurify and do not change it afterwards. Allow only `http`, `https` and `mailto` in links.
- **Why:** A script in someone's name or comment runs in every reader's session.
- **Test:** Save `<img src=x onerror=...>` and a `javascript:` link in every text field, open each page, email and admin screen that shows it, and assert that nothing runs. Fail the build on new raw HTML sinks that are not on a reviewed list.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-04: Queries use parameters
- **Tags:** api, database
- **Applies when:** The project talks to a SQL or NoSQL database, or runs shell commands.
- **Requirement:** Pass values as parameters and never build a query from strings. Table names, columns and sort order cannot be parameters, so map them from a fixed list. NoSQL filters accept plain values only, not objects. Run other programs with an argument list and no shell. The app's database user has only the rights it needs.
- **Why:** A query built from text lets the user write part of the query.
- **Test:** Search the code for queries and commands built by joining or formatting strings. Send quotes, `$ne` objects and an unknown sort column to each endpoint, and expect normal results or 400.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-05: The server fetches only what it should (SSRF)
- **Tags:** url-fetch, webhooks, ai
- **Applies when:** The server opens a URL that a user can influence, such as webhooks, link previews, imports, image proxies or an AI browsing tool.
- **Requirement:** Allow only known hosts when you can. Otherwise resolve the name, refuse private, loopback and link-local addresses in IPv4 and IPv6, and connect to the address you checked. Do not follow redirects without checking each one. Set time and size limits. On AWS, require IMDSv2.
- **Why:** The server can reach internal services and cloud credentials that the user cannot.
- **Test:** Point the feature at `127.0.0.1`, `169.254.169.254`, `[::1]`, `[::ffff:127.0.0.1]`, a name that resolves to a private address, and a public page that redirects to one. Expect a refusal each time.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-06: File paths stay inside their folder
- **Tags:** uploads, files
- **Applies when:** Any part of a file path comes from a request, a file name or an archive.
- **Requirement:** Prefer an id that the server maps to a file. Otherwise resolve the full real path, links included, and check that it is still inside the allowed folder. Check with a path function, not with "starts with", since `/data-old` starts with `/data`. Check each entry when unpacking an archive.
- **Why:** `../` in many encodings reads or overwrites files elsewhere on the server.
- **Test:** Request `../`, `..%2f`, `%252e%252e%252f`, `..\`, an absolute path, a null byte and a sibling folder that shares the prefix. Unpack an archive that holds a `../` entry. Expect refusals.
- **Source:** https://community.owasp.org/attacks/Path_Traversal
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-07: Regular expressions cannot hang the server
- **Tags:** api
- **Applies when:** The project runs a regular expression on outside text.
- **Requirement:** Check the length first. Avoid nested repeats such as `(a+)+`. Use an engine without backtracking or a time limit where there is one. Users cannot supply their own patterns to a backtracking engine.
- **Why:** A short crafted string can keep one processor busy for a very long time.
- **Test:** Run each pattern on a long near-match (many valid characters, then a wrong last one) under a strict time limit, and fail if it goes over. Add a linter rule for unsafe patterns.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-08: No prototype pollution
- **Tags:** api, javascript
- **Applies when:** The project is JavaScript or TypeScript and merges, clones or sets object keys that come from input.
- **Requirement:** Refuse the keys `__proto__`, `constructor` and `prototype`. Use `Map` or `Object.create(null)` for data keyed by users. Keep merge libraries patched.
- **Why:** One request can add a property to every object in the process, for example `isAdmin`.
- **Test:** Send a JSON body with `__proto__` and with `constructor.prototype` holding a marker, then assert that a new empty object does not have the marker.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-09: User text is data, never a template
- **Tags:** email, user-content
- **Applies when:** The project uses a server-side template engine for pages, emails, documents or messages.
- **Requirement:** Templates come from the code. User text goes in as a variable. If users must edit templates, use an engine without logic and run it in isolation.
- **Why:** Text joined into a template can run code on the server.
- **Test:** Put `{{7*7}}`, `${7*7}` and `<%= 7*7 %>` in each field that reaches a page, email or document, and expect the same text back, never `49`.
- **Source:** https://portswigger.net/web-security/server-side-template-injection
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-10: XML without external entities
- **Tags:** xml, sso
- **Applies when:** The project reads XML, including SVG, DOCX, XLSX, RSS and SAML.
- **Requirement:** Turn off document type definitions and external entities. In Python, use `defusedxml`. Set size limits.
- **Why:** A small XML file can read server files, call internal addresses or fill the memory.
- **Test:** Parse a file with an external entity that points to a local marker file, and a nested-entity file. Expect an error, no marker text and steady memory.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-11: GraphQL limits depth, aliases and batches
- **Tags:** graphql
- **Applies when:** The project has a GraphQL endpoint.
- **Requirement:** Limit depth, list sizes and total cost. Count aliased and batched operations one by one for rate limits, and turn batching off for login and codes. Check permission in each resolver. Turn introspection off for strangers on a private API.
- **Why:** One request with a hundred aliases is a hundred password guesses that count as one.
- **Test:** Send a query that is too deep, a list of one million, and one request with 100 aliased logins. Expect refusals, and the attempt limit of LG-01 to trigger.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### IN-12: Uploads are checked, renamed and kept apart
- **Tags:** uploads
- **Applies when:** Users can upload files.
- **Requirement:** Require login where possible. Allow a short list of types, and check the content as well as the extension. Cap the size and the unpacked size. Give the file a random name, and store it outside the web root or on another domain. Re-encode images, which also removes location data. Serve other files as downloads with `nosniff`. Treat SVG and HTML as code. Private files need the check in AC-04.
- **Why:** An upload can be a script, a bomb, or a page that runs on your domain.
- **Test:** Upload an HTML file named `.jpg`, an SVG with a script, a zip bomb, an oversized file and a name with `../`. Expect refusals or a harmless download. Upload a photo with GPS data and check that the stored copy has none.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified
