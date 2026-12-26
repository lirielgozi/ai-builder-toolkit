# Reliability rules

The project does not break, and when something fails the user knows what to do. Load this file for
every project that people use or that runs unattended.

Numbers seen in videos and checklists (a 10 second timeout, 10 MB, a 30 minute session, a nightly
backup) are examples, not standards. Choose each number from the risk and from real use, and write
the number and the reason in the spec.

Some reliability points already live in other files. Do not write them twice:

| Point | Rule |
|---|---|
| Input checked on the server | IN-01 |
| Upload and body size limits | IN-02, IN-12 |
| API rate limits | TR-09, TR-01 |
| A malformed request does not crash the server | TR-03 |
| Errors do not leak internals | TR-10 |
| Session expiry | LG-09 |
| Secrets out of the code | SI-01 |
| Backups and a tested restore | SI-09 |

### RE-01: Errors say what happened and what to do
- **Tags:** site, form, api
- **Applies when:** People use the project through a screen, a command line or an API.
- **Requirement:** Each error says in plain words what went wrong and what to do next, next to the place it belongs to. What the user typed is kept. Unexpected errors show a short reference id that finds the log entry (RE-09). API errors have a stable code as well as text. The limits on what an error may reveal are in TR-10.
- **Why:** "Something went wrong" leaves the user stuck and tells you nothing when they report it.
- **Test:** Trigger each expected failure (bad input, offline, refused, not found, server error) and assert on the text, the next step and that the form is still filled in. Look up the shown id in the log.
- **Source:** https://www.nngroup.com/articles/ten-usability-heuristics/, https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-02: Every outside call has a timeout
- **Tags:** api, server, payments, ai
- **Applies when:** The project calls a database, an API, a queue, a mail server or a model.
- **Requirement:** Set a connection timeout and a total timeout on every client, and do not trust the library's default. Choose the value from how long that call really takes, for example a little above its slowest normal answers. The steps inside one request must fit in that request's own limit. Say in the spec what the user sees when the time is up.
- **Why:** One slow service fills every worker with waiting requests, and then the whole app is down.
- **Test:** Point each client at a stub that accepts the connection and never answers. Expect a clean error within the limit, and expect other pages to keep working. Search the code for clients with no timeout.
- **Source:** https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-03: Retry only what is safe to repeat
- **Tags:** payments, messages, automation, api
- **Applies when:** The project tries a failed call again, in its own code, a library, a queue or a scheduled job.
- **Requirement:** Retry only short-lived failures of calls that can be repeated without a second effect. Wait longer each time, add randomness, and cap both the wait and the number of tries. Retry in one layer only. Do not retry a refusal such as 400 or 403. A 429 may be retried after the wait it names. For payments, orders and messages, a retry needs an idempotency key (RE-04), and a timeout means "result unknown, look it up", never "failed, send again".
- **Why:** The first call may have worked even though the answer was lost, so a blind retry charges or sends twice. Retries in several layers multiply. Five layers with three tries each can mean 243 times the load.
- **Test:** Make a stub perform the action and then drop the connection. Expect one charge, order or message in total, and expect the app to look up the result. Make a stub fail always and assert on the number of tries and the growing, uneven waits.
- **Source:** https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter, https://www.rfc-editor.org/rfc/rfc9110, https://docs.stripe.com/error-low-level
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-04: The server stops duplicate submits
- **Tags:** payments, form, messages, money
- **Applies when:** A repeated request could create, charge, send or book something twice.
- **Requirement:** The client sends one idempotency key per user action and reuses it on every try. The server stores the key with the result, under a unique index and in the same database transaction as the action, and returns the first result for a repeat. The same key with different content is refused. For an outside action such as a charge, save the key first and pass the same key to the provider. Provider keys expire, so after that window look the result up and do not send again. Disabling the button is a courtesy and not the protection.
- **Why:** Double clicks, refreshes, lost answers and two open tabs all send the same request again, and none of them ask the button.
- **Test:** Send the same request twice in parallel, straight to the API, and expect one record and the same answer. Send it again after a server restart. Send the same key with a different amount and expect a refusal.
- **Source:** https://docs.stripe.com/api/idempotent_requests, https://www.rfc-editor.org/rfc/rfc9110
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-05: Loading has a visible state and an end
- **Tags:** app-ui
- **Applies when:** A screen waits for data or for an action to finish.
- **Requirement:** Show at once that work is going on, and announce it to screen readers. Every loading state ends in content, an empty state or an error with a way to try again. It never spins forever. Keep the layout steady, so buttons do not jump under a finger.
- **Why:** Without a sign, people think the app is broken and press again.
- **Test:** In a browser test, slow the network and assert that the loading sign appears. Then block the request and assert that it turns into an error with a retry within the limit of RE-02.
- **Source:** https://www.nngroup.com/articles/ten-usability-heuristics/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-06: Empty screens explain themselves
- **Tags:** app-ui
- **Applies when:** A list, table, search, chart or dashboard can have no data.
- **Requirement:** Write a separate text for "nothing yet", "no match for this filter" and "could not load". Each says what belongs here and offers the next step. Never show the empty text while data is still loading, or in place of an error.
- **Why:** The first screen of every new user is empty. An error that looks like "no data" makes people believe their data is gone.
- **Test:** Open each screen as a new user, with a filter that matches nothing, and with the API failing. Assert three different texts.
- **Source:** https://www.nngroup.com/articles/empty-state-interface-design/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-07: A missing page is a real 404
- **Tags:** site, api
- **Applies when:** The project has web pages or an API with addresses.
- **Requirement:** An unknown address or a deleted record returns status 404 (or 410) with a helpful page that links home or to search. Single-page apps and static hosts must not answer 200 for everything. Records that exist but are not yours may also answer 404, so that they are not revealed (AC-04). When a site is rebuilt, old addresses redirect to the new ones.
- **Why:** An error page that answers 200 is a "soft 404". It confuses search engines, monitoring and API clients.
- **Test:** Request a random address, a deleted record and an unknown API path. Expect 404 each time, with a page for browsers and JSON for the API.
- **Source:** https://developers.google.com/search/docs/crawling-indexing/http-network-errors
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-08: One error does not kill the process
- **Tags:** server, automation
- **Applies when:** The project runs a long-lived process: a server, a worker, a bot or a scheduled job.
- **Requirement:** An error in one request or job is caught at its edge, answered and logged, and the others go on. That includes async code, timers, sockets and event handlers. An error that still reaches the top is logged and the process exits, since its state can no longer be trusted. A supervisor outside the process restarts it, with a growing delay. After a restart, unfinished work resumes or is marked as unknown, and is not blindly repeated (RE-03).
- **Why:** By default, Node ends the whole process on one uncaught error or unhandled promise. Its documentation also says that carrying on after such an error is not safe.
- **Test:** Add test routes that throw in sync code and in an awaited promise. Expect 500 for that request and a normal answer to a second request in flight. Then throw in a timer with no handler, and expect a log line, an exit and a restart by the supervisor. Kill the process in the middle of a job and expect no lost and no doubled work.
- **Source:** https://nodejs.org/api/process.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-09: Logs can be searched
- **Tags:** server, api
- **Applies when:** The project runs server code anywhere but the developer's own screen.
- **Requirement:** Write structured lines to standard output with a time, level, request id and user id (not a name or email). The platform collects them in one place that outlives the server, with a set time to keep them. The request id follows the request through every service. Passwords, tokens and personal data that is not needed stay out. The security events are in SI-10.
- **Why:** When a user reports a problem from yesterday, the answer must take minutes. Logs inside a container vanish with it.
- **Test:** Make one request with a known id and find all its lines with one search, after a redeploy. Send marker personal data and a marker password, and assert that neither is in the logs.
- **Source:** https://12factor.net/logs, https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-10: Uptime is watched from outside
- **Tags:** site, api, server
- **Applies when:** Someone would mind if the project were down.
- **Requirement:** A check that runs on another provider or network calls a real page and checks the content as well as the status. With a backend, it also calls a health address that touches the database. Do not use that address to restart the app, or a database fault becomes a restart loop. Watch the certificate and domain end dates too. Scheduled jobs report in, and silence raises the alarm. The alert reaches a person and says what to do. Say in the spec who gets it.
- **Why:** A monitor on the same server goes down with it and stays silent. An alert that needs no action teaches people to ignore alerts.
- **Test:** Stop the app in a test environment and measure the time until the alert arrives. Stop a scheduled job and expect an alert. Break the database only and expect the health check to fail.
- **Source:** https://sre.google/sre-book/monitoring-distributed-systems/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-11: Errors are tracked, without collecting people
- **Tags:** api, app-ui
- **Applies when:** The project has users and runs in production.
- **Requirement:** Send unhandled errors from server and browser to a tracker, with the release, the environment and the request id, grouped and with an alert on a new kind. Remove passwords, tokens, cookies, form content and personal data inside the app, before sending. Use an internal id for the user. Leave session replay off, or follow LC-04. Name the tracker in the privacy policy (LC-01).
- **Why:** Most users never report an error. A tracker that copies whole requests becomes a second store of private data, held by another company.
- **Test:** Throw an error in a request that carries a marker password, token and email. Assert that the event arrives with the right release, and that no marker is in the captured outgoing payload.
- **Source:** https://docs.sentry.io/platforms/javascript/data-management/sensitive-data/, https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-12: Development and production never share data
- **Tags:** database
- **Applies when:** The project has a database, storage, queue or outside account.
- **Requirement:** Each environment has its own database, storage, keys and outside accounts. A developer's machine and the tests cannot reach production. At start, the app checks that its environment name and its database match, and stops if they do not. Real personal data is not copied to development. Schema changes run on a copy first.
- **Why:** The test that empties a table must never find the real one.
- **Test:** Start the app and the test suite with a marker address that is labelled as production, and expect both to refuse. Check from the network rules that a developer machine has no route to the production database.
- **Source:** https://12factor.net/config
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-13: Tried on a real phone
- **Tags:** site, app-ui
- **Applies when:** People can open the project on a phone.
- **Requirement:** Before launch and after large changes, go through the main tasks on at least one real phone, on mobile data. Include login, the keyboard over forms, file upload, payment, rotation, large text and going back, as far as they exist. Browser emulation is fine for daily work but is not the final check.
- **Why:** Chrome's own documentation calls its device mode a "first-order approximation". It cannot copy a phone's processor.
- **Test:** A dated checklist in the repository with the phone, system version, tasks and result. Automated browser tests at phone width run on each pull request.
- **Source:** https://developer.chrome.com/docs/devtools/device-mode
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-14: Someone tries to break it on purpose
- **Tags:** payments, money, login
- **Applies when:** The project is about to launch, or a feature handles money, logins or data that cannot be replaced.
- **Requirement:** List the abuse cases next to the user stories: what would a thief, a bored teenager and an unlucky user do. Someone who did not write the feature tries them on a test environment, and also stops the database, slows an outside service and fills the disk. Each finding becomes a test. Testing production needs the owner's yes and a limit on the possible damage. Never test what belongs to others.
- **Why:** The person who built it tests what they meant, not what they forgot.
- **Test:** A dated session note with what was tried and what happened, and an automated test for every bug it found.
- **Source:** https://cheatsheetseries.owasp.org/cheatsheets/Abuse_Case_Cheat_Sheet.html, https://principlesofchaos.org/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-15: Automatic actions stop when the data looks wrong
- **Tags:** automation, money
- **Applies when:** The project deletes, pays, orders, sends or shuts something down by itself, by a job, a rule or an AI.
- **Requirement:** Before acting, check that the data is present, fresh and plausible. Empty, old or suddenly much smaller data means stop and alert, never "act on everything". Cap the number and total value of actions per run and per day. Have a stop switch that works without a deploy and is off by default after a restore or in a new environment. A dry run shows what would happen.
- **Why:** At Google, a job once read an empty list as "all machines" and wiped almost a whole network of them. A restored old backup can cause the same: the project sees a difference and "corrects" it in the real world.
- **Test:** Run the job against an empty database, an old backup and a list that is half its usual size, with stub outside services. Expect no action and one alert. Try more actions than the cap. Press the stop switch in the middle of a run. Do this as part of the restore drill of SI-09.
- **Source:** https://sre.google/sre-book/automation-at-google/
- **Last checked:** 2026-12-25
- **Review every:** 180 days
- **Status:** verified

### RE-16: Every release has a way back
- **Tags:** site, database, automation
- **Applies when:** A new version goes to a system that people use, that holds data, or that acts by itself.
- **Requirement:** Release the same version that was tested on the staging system. Before it starts, write down how to go back to the last good version, and whether that version still works with the changed database. If the database changes, take a fresh backup first and check that the file is complete. Pick a quiet time, and let the release refuse to start while something critical is in progress. Afterwards, check the live system from outside and compare the settings with a copy taken before. If the release closes a security hole, say that going back opens it again.
- **Why:** Some faults show only with real traffic. Without a way back that was planned, the choice is to repair a broken system under pressure or to stay offline.
- **Test:** On staging, release, go back to the previous version on the changed database, and check that it works. After each live release, a script requests the health page, a protected route without a login (expect 401) and the attacks that were fixed (expect a refusal), and compares version, database changes and settings with what was planned.
- **Source:** https://sre.google/workbook/canarying-releases/, https://sre.google/sre-book/release-engineering/, https://www.postgresql.org/docs/current/backup-dump.html
- **Last checked:** 2026-12-26
- **Review every:** 180 days
- **Status:** verified
