# README anatomy

A section-by-section template with copy-ready snippets, and how to adapt it to different kinds of
project. The layout comes from a README that worked well in practice: a small static storefront
site with a build script, cloud hosting described in OpenTofu, and a GitHub Actions deploy. Use
it as a menu, not a checklist: keep the sections the project can fill truthfully.

Placeholders are in capitals: `PROJECT`, `OWNER/REPO`, `PORT`. Replace every one.

## Contents

1. [The 30-second test](#the-30-second-test)
2. [Length budget](#length-budget)
3. [Section order](#section-order)
4. [Header block](#header-block)
5. [Badges](#badges)
6. [Hero](#hero)
7. [Contents line](#contents-line)
8. [At a glance](#at-a-glance)
9. [Screenshot tour](#screenshot-tour)
10. [Quick start](#quick-start)
11. [How it is built](#how-it-is-built)
12. [Architecture](#architecture)
13. [How a change goes live](#how-a-change-goes-live)
14. [Infrastructure as code](#infrastructure-as-code)
15. [Tests](#tests)
16. [Alerts](#alerts)
17. [Details blocks](#details-blocks)
18. [Moving reference material into docs](#moving-reference-material-into-docs)
19. [Status and known gaps](#status-and-known-gaps)
20. [Further reading and the footer](#further-reading-and-the-footer)
21. [Writing style](#writing-style)
22. [GitHub's HTML rules](#githubs-html-rules)
23. [Adapting to the project](#adapting-to-the-project)

## The 30-second test

Someone landing on the repo should get, from the first screen and a short scroll:

1. **What it is**, in one sentence (the tagline) and one more line of context.
2. **What it looks like**: one picture (screenshot, diagram, or real output).
3. **How to run it**: the shortest command sequence that works.
4. **How it works**: one diagram and a few table rows.

Everything after that is reference material for people who stay.

The first screen (about the top 1000 px) holds the header, the hero and the key table, in that
order. If the user asked for something in particular (a deployment diagram, screenshots), that
is the hero. Navigation does not belong there: a tall contents list or a table that restates the
tagline pushes the picture below the fold. `render_check.py` saves `first-screen-light.png` and
`first-screen-dark.png` so you can judge it.

## Length budget

A README a newcomer can skim in a few minutes: as a rough guide, under about 400 lines and
2,500 visible words (the words a reader sees without opening any `<details>`, not counting code
blocks). Go longer only when the user wants a single-page handbook.

When restructuring an existing README, measure it first and compare at the end
(`render_check.py --baseline <copy of the old README>` reports both). A restructure of a long
README should come out shorter. If it grew, the usual causes are a summary table placed in
front of the same text folded into `<details>`, or reference material kept on the page instead
of [moved into docs](#moving-reference-material-into-docs).

## Section order

| # | Section | Include when | Device |
|---|---|---|---|
| 0 | Header | Always | Centred logo, `<h3>` tagline, one line, 3 to 6 badges |
| 1 | Hero | Always | What the user asked to see, or one screenshot, diagram or real terminal session |
| 2 | Contents | More than about 6 sections | One line of anchor links separated by " · " |
| 3 | At a glance | Always | Two-column table with real header cells |
| 4 | Tour | The project has a UI | HTML table grid of screenshots with captions that name the route, plus phone shots |
| 5 | Quick start | Always | Prerequisites line, one command block, where to look next |
| 6 | How it is built | There is a build step or a data flow worth showing | Mermaid flow, annotated tree, bold-lead bullets for common edits |
| 7 | Architecture | It runs somewhere (cloud, cluster, servers, devices) | Mermaid diagram, "Piece \| What it does" table |
| 8 | How a change goes live | There is CI/CD | Mermaid pipeline, table of required variables or secrets (names only) |
| 9 | Infrastructure as code | There is IaC | Annotated tree, where state lives, commands, `<details>` for first-time setup |
| 10 | Tests | There are tests | What they cover, how to run them; long option lists in a linked doc |
| 11 | Status | The project is not finished, or has known gaps | Task-list checklist, then a short "Known gaps" list |
| 12 | Further reading | There are deeper docs, or material moved out of the README | Bullets: `[link](path): what it holds` |
| 13 | Contributing, licence | The files exist | One line each, linking to the files |

## Header block

Everything centred with `align="center"` (GitHub strips `style`). Use the project's existing logo
only; do not draw one. Point at it where the repo already keeps it rather than copying it into a
new folder: one file stays the source of truth when the brand changes. The same goes for icons
and wordmarks used further down.

```html
<p align="center">
  <img src="assets/logo.svg" alt="PROJECT" width="240">
</p>

<h3 align="center">ONE SENTENCE: WHAT IT DOES FOR WHOM.</h3>

<p align="center">
  ONE MORE LINE OF CONTEXT: <b>THE KEY FACT</b>, AND WHERE IT RUNS OR SHIPS.
</p>
```

When the repo has a light and a dark version of the logo, let the reader's theme choose:

```html
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo-light.svg" alt="PROJECT" width="240">
  </picture>
</p>
```

A logo that is dark on a transparent background disappears in dark mode. If only that version
exists, check `readme-dark.png` from the render check and, if needed, leave the logo out of the
header rather than editing the brand asset.

## Badges

Badges are a quick summary of the stack and the state of the project. Each one must be true.

```html
<p align="center">
  <img alt="Python 3.9+" src="https://img.shields.io/badge/Python-3.9%2B-3776AB?logo=python&logoColor=white">
  <img alt="OpenTofu" src="https://img.shields.io/badge/IaC-OpenTofu-FFDA18?logo=opentofu&logoColor=black">
  <img alt="Tests: Playwright" src="https://img.shields.io/badge/Tests-Playwright-2EAD33?logo=playwright&logoColor=white">
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/Licence-MIT-blue"></a>
</p>
```

- **Static badges are the safest.** `https://img.shields.io/badge/LABEL-MESSAGE-COLOR` with
  `?logo=SLUG&logoColor=white`. In LABEL and MESSAGE, write `-` as `--`, `_` as `__`, a space as
  `%20`, `+` as `%2B`. Logo slugs are Simple Icons names (python, typescript, docker,
  kubernetes, terraform, opentofu, githubactions, amazonwebservices, googlecloud, playwright).
- **A CI status badge** only for a workflow file that exists, using GitHub's own badge:
  `[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)`.
  For a private repo it does not render for anonymous viewers, and shields.io dynamic badges
  cannot read private repos at all; say so to the user, or use a static badge.
- **Version or download badges** from a registry (npm, PyPI, crates.io) only when the package is
  really published under that name. Otherwise use a static badge with the version from config.
- Keep it to 3 to 6. Give each one real alt text.

## Hero

The picture that answers "what does it look like", or the one the user asked for. Full width,
right under the header, then a horizontal rule. Show it once: the tour below starts with the
next screen, not the hero again.

```html
<p align="center">
  <img src="docs/images/home.webp" alt="WHAT THE SCREEN SHOWS, IN WORDS" width="100%">
</p>

---
```

No UI: put the architecture diagram here instead, or a real terminal session (see
[Adapting to the project](#adapting-to-the-project)). A diagram as the hero shows every real
path (see `mermaid-guide.md`), because it is the one the 30-second reader trusts.

## Contents line

One compact line of links, one per `##` section, separated by " · ", right under the hero rule
and without a heading of its own. A vertical list takes a whole screen for what one line does,
and GitHub also has its own outline button. Skip it for short READMEs.

```markdown
<p align="center">
  <a href="#at-a-glance">At a glance</a> ·
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="#how-it-is-built">How it is built</a> ·
  <a href="#status">Status</a>
</p>
```

Plain Markdown works too, left-aligned:
`[At a glance](#at-a-glance) · [Run it locally](#run-it-locally) · [Status](#status)`.

Anchor slugs follow GitHub's rules: lowercase, punctuation removed, each space becomes `-`,
repeats get `-1`, `-2`. "What's new in v2.0?" becomes `#whats-new-in-v20`. The render check
verifies every anchor.

## At a glance

A two-column table with real header cells and bold row labels. Short rows, links to the folders
they describe, the one number that matters in bold. Every row says something the tagline does
not; a "What it is" row that repeats the tagline wastes the first screen.

```markdown
## At a glance

| Topic | Detail |
|---|---|
| **Stack** | LANGUAGE AND FRAMEWORK, FROM THE CONFIG. |
| **Runs on** | WHERE, FROM THE INFRA CODE. **COST OR SCALE FACT IF SOURCED.** |
| **Infrastructure** | TOOL: [`infra/`](infra), ONE LINE. |
| **Deploys** | WHAT TRIGGERS A DEPLOY, FROM THE WORKFLOW. |
| **Tests** | WHAT KIND, WHAT THEY COVER. |
```

Do not leave the header row empty (`| | |`): GitHub draws it as a blank grey band, and
`render_check.py` warns about it.

## Screenshot tour

An HTML table, two shots per row, captions in the row below. `width="50%"` on the cells and
`width="100%"` on the images keep the grid inside the column.

```html
## A tour of PROJECT

<table>
  <tr>
    <td width="50%"><img src="docs/images/dashboard.webp" alt="The dashboard with three sample projects" width="100%"></td>
    <td width="50%"><img src="docs/images/editor.webp" alt="The editor with a draft open" width="100%"></td>
  </tr>
  <tr>
    <td><b>Dashboard</b> <code>/projects</code>. Every project at a glance.</td>
    <td><b>Editor</b> <code>/projects/:id</code>. Changes save as you type.</td>
  </tr>
  <tr>
    <td><img src="docs/images/share-dialog.webp" alt="The share dialog" width="100%"></td>
    <td><img src="docs/images/settings-dark.webp" alt="Settings in dark mode" width="100%"></td>
  </tr>
  <tr>
    <td><b>Sharing</b> <code>/projects/:id</code>, Share button. One link, view or edit.</td>
    <td><b>Settings</b> <code>/settings</code>, dark mode. Follows the system setting.</td>
  </tr>
</table>

<p align="center">
  <img src="docs/images/phone-home.webp" alt="The dashboard on a phone" width="260">
  &nbsp;&nbsp;&nbsp;
  <img src="docs/images/phone-editor.webp" alt="The editor on a phone" width="260">
</p>
<p align="center"><sub>On a phone: the dashboard <code>/projects</code> and the editor <code>/projects/:id</code>.</sub></p>
```

Captions follow one pattern: **Page name** and its route, then one short sentence. Readers use
the route to find the page in the code and in the running app. Order the shots the way a user
meets them: entry, main feature, a stateful moment (a dialog, a cart, a filled form), settings.
The hero is not repeated here.

Phone shots display at least about 250 px wide (`width="260"`); smaller and the text cannot be
read. Two fit side by side in the column, and three at 260 px still fit in 830 px.

When the user asks for **desktop and mobile**, show each main page in both views, one row per
page, so the reader can compare them. In the 830 px column, a 65/35 split shows the phone shot
at about 260 px (cell padding takes some of it; 68/32 comes out under 240 px):

```html
<table>
  <tr>
    <td width="65%"><img src="docs/images/dashboard.webp" alt="The dashboard on a desktop" width="100%"></td>
    <td width="35%"><img src="docs/images/phone-dashboard.webp" alt="The dashboard on a phone" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><b>Dashboard</b> <code>/projects</code>. Every project at a glance.</td>
  </tr>
</table>
```

If a page cannot be shown in one of the views (it needs a real account, it has no phone
layout), say so in a line under the tour rather than leaving the reader to wonder.

## Quick start

The shortest path that really works on a clean checkout, copied from the project's scripts.

````markdown
## Run it locally

You need Node.js 20 or later.

```bash
npm ci
npm run dev
```

Then open <http://localhost:PORT>. `npm test` runs the tests.
````

Name the prerequisites with versions from config (`engines`, `.nvmrc`, `requires-python`,
`go.mod`, `rust-toolchain.toml`). If the steps differ by operating system, show the common case
and put the other in a comment on the same line:

```bash
.venv\Scripts\activate          # macOS or Linux: source .venv/bin/activate
```

## How it is built

A short paragraph naming the source of truth, a flow diagram (see `mermaid-guide.md`), an
annotated tree, and bullets for the edits people make most.

````markdown
## How it is built

Everything a page needs lives in [`data/site.json`](data/site.json). [`build.py`](build.py) pours
it into the templates and writes plain files to `dist/`, which is what gets hosted.

```mermaid
flowchart LR
    ...
```

```
src/                 the source
  data/site.json     products, prices, settings
  templates/         shared page shell
build.py             src/ -> dist/
dist/                generated; never edit by hand
tests/               end-to-end tests
```

- **Add a page:** add it to `pages` in `site.json` and rebuild.
- **Change the styles:** everything is in `src/assets/site.css`.
````

Use a plain fence (no language) for the tree so GitHub does not colour it. Align the comments.
Only list folders a newcomer needs.

## Architecture

A paragraph on the shape of the system, a diagram from the infrastructure code, then a table for
everything the diagram cannot hold.

```markdown
| Piece | What it does |
|---|---|
| **CDN** | Serves the site over HTTPS from an edge cache that every deploy clears. |
| **Bucket** | Holds the built site. Private: only the CDN can read it. |
| **Certificate** | The TLS certificate for the domain. |
| **Budget alert** | Emails when monthly spend passes the set amount. |
```

Bold the piece names. Include the pieces that are not drawn (certificates, plans, alerts) so the
table is the complete list.

## How a change goes live

One paragraph on what triggers a deploy and how it authenticates (bold the safety fact, for
example that no long-lived cloud keys are stored in CI), the pipeline diagram, then the settings
it needs. List variable and secret **names** only, never values.

```markdown
| Variable | Where it comes from |
|---|---|
| `DEPLOY_ROLE_ARN` | `tofu output deploy_role_arn` |
| `SITE_BUCKET` | `tofu output bucket_name` |
```

## Infrastructure as code

An annotated tree of the IaC folder, where state lives (described, without secrets), the
day-to-day commands, and the one-time setup in `<details>`.

````markdown
## Infrastructure as code

```
infra/
  modules/web/        everything the site needs
    storage.tf        private bucket
    cdn.tf            distribution and edge function
    dns.tf            zone, certificate, records
  prod/               uses the module for the live site
```

**State** is kept remotely in the backend configured in `infra/prod/backend.tf`.

```bash
cd infra/prod
tofu init
tofu plan
```
````

## Tests

What the tests cover in one sentence (or a short `Test | What it covers` table, checked against
what the build actually registers), how to install and run them. A long list of options or
flags goes in a linked doc.

````markdown
## Tests

[`tests/`](tests) drives the app in a real browser: sign-in, the editor, sharing and the 404 page.

```bash
npm run test:e2e
```
````

## Alerts

GitHub knows exactly five: `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`. Anything else
shows as a plain quote with the marker as text. The marker goes alone on the first line.

```markdown
> [!IMPORTANT]
> Every address the app is served from must be on the payment provider's allowed list.
> Otherwise checkout silently falls back to the demo cart.
```

Use one or two per README, for the thing that silently breaks or costs money. A page full of
alerts teaches readers to skip them; the other gotchas go in the
[Known gaps](#status-and-known-gaps) list.

## Details blocks

For short optional material that appears nowhere else on the page: first-time setup,
troubleshooting, a decision's background. Two things it is not for: a second copy of something
a table or paragraph already says (the copies drift apart, and the page doubles in length), and
long reference material, which reads better as its own page
([moved into docs](#moving-reference-material-into-docs)). The blank line after `</summary>` is
required for the Markdown inside to render.

```html
<details>
<summary><b>First deploy, step by step</b></summary>

1. Apply the infrastructure once with the custom domain switched off.
2. Set the repository variables above, then run the deploy workflow.
3. Point the domain's name servers at the new zone.

More in [`infra/README.md`](infra/README.md).
</details>
```

## Moving reference material into docs

When a README is long because it is thorough, the fix is to move material, not to fold it or
copy it. Pure reference material, the kind a reader looks up rather than reads (per-component
deep dives, full option tables, long procedures, check or benchmark logs), moves into a linked
page such as `docs/<topic>.md` or the component's own README. The README keeps what a newcomer
needs, usually as a table, plus one line that links to the rest.

```markdown
## Components

| Component | What it does | Status |
|---|---|---|
| [**ingest**](ingest/) | Reads the upstream feeds every five minutes. | Live |
| [**scorer**](scorer/) | Ranks items with the current model. | Live |
| [**notifier**](notifier/) | Sends the daily digest. | Planned |

Settings, failure modes and tuning for each one: [docs/components.md](docs/components.md).
```

- **Carry it over verbatim.** The goal is to change where the text lives, not what it says, so
  nothing is lost. If a moved fact turns out to be wrong, correct it and mention it to the user.
- **Start the new page** with one sentence on what it holds and a link back to the README.
- **Keep anchors other files cite.** Before renaming or moving a heading, search the repo for
  links to it (`git grep -n "README.md#"`, or a plain search where there is no git). Keep the
  heading if you can. If its content must move, leave a short stub so old links still land:

  ```markdown
  ## Code signing

  Moved to [docs/releasing.md](docs/releasing.md#code-signing).
  ```

- **List the new pages** under Further reading too, so nothing is reachable only from one link.

## Status and known gaps

An honest list of what is done and what is not, then the gotchas. Readers trust a README more
when it says what is missing, and a newcomer who hits a known trap that the README never
mentioned stops trusting the rest of it.

```markdown
## Status

- [x] Core editor and sharing
- [x] End-to-end tests
- [ ] Billing (sample data on `/account` until then)
- [ ] Public launch

**Known gaps**

- Editing a secret in `.env` and applying again does not change it: the stored value is created
  once and then ignored (`lifecycle { ignore_changes }` in `infra/secrets.tf`). Change it in the
  secrets store.
- [`docs/deploy.md`](docs/deploy.md) says production is updated by the playbook; in practice
  [`scripts/release.sh`](scripts/release.sh) does it. The script is current.
- Remote login is open to any address on both servers (`infra/network.tf`).
```

What goes in the list: anything a newcomer would trip over (a setting that is silently ignored,
a step that only works on one operating system, an unsafe default), and every place where two
documents, or a document and the code, disagree. Say which one is right when the code shows it.
Each item names the file it comes from. The one gotcha that silently breaks things also gets an
alert near the step where it bites.

## Further reading and the footer

```markdown
## Further reading

- [Architecture decision records](docs/adr/): why each major choice was made.
- [Operations notes](docs/ops.md): alerts, backups and how to restore.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Released under the [MIT licence](LICENSE).
```

Only link files that exist. Only state a licence that the LICENSE file states.

## Writing style

- Plain, short sentences. One idea each. Prefer a full stop or a colon to a long aside.
- Each fact once. If a table says it, the paragraph under it does not; link instead of
  repeating. After writing, search for facts stated twice and for counts (tests, components,
  environments) that disagree.
- Name things the way the code names them, in `code` when they are identifiers, paths or
  commands.
- Bold one fact per sentence at most, or the lead of a bullet or caption.
- No marketing words ("blazing", "revolutionary", "seamless") and no "simply" or "just": what is
  simple for the author is not for the reader.
- Diagram labels follow "Title<br/>detail · detail". Edge labels number a sequence: "1 · DNS".
- Tables over paragraphs for anything with more than three parallel items.
- Say what is not done yet. Leave out what is not known.

## GitHub's HTML rules

- Removed: `style` and `class` attributes, `<style>`, `<script>`, `<iframe>`, event handlers.
  Kept: `align`, `width`, `height`, `alt`, `<picture>`/`<source>`, `<details>`/`<summary>`,
  `<table>`, `<b>`, `<code>`, `<br>`, `<kbd>`, `<sub>`, `<sup>`.
- Markdown inside an HTML block needs a blank line between the HTML tag and the Markdown.
- Relative links and image paths resolve from the README's folder; a leading `/` means the repo
  root. They are case-sensitive.
- Mermaid renders in fenced ` ```mermaid ` blocks; no click handlers, no icon fonts.
- Images: WebP, PNG, JPG, GIF and SVG all work. SVG images are shown as images (no scripts, no
  external fonts).

## Adapting to the project

### Web app or website

The full layout above. Hero is the home or main screen. Tour shows 4 to 6 desktop shots and
phone shots; when the user asks for desktop and mobile, each main page in both. Architecture and
pipeline sections when the repo deploys itself. Infrastructure that is planned but not built
gets a short, clearly labelled section, not most of the page.

### Library or SDK

- Hero: the smallest useful code example and its real output (run it to get the output).
- Install line from the registry name in the package config; supported language versions from
  config or the CI matrix.
- "Usage": 2 or 3 examples taken from tests, examples/ or docs, each runnable as shown.
- A short API overview table (`Function | What it does`) that links to the full docs.
- A diagram only if there is a real flow worth seeing (a plugin pipeline, a request lifecycle).

### Command-line tool

- Hero: a real terminal session in a `console` block, with the command and its actual output.

  ```console
  $ PROJECT scan ./photos
  Scanned 214 files in 1.2 s
  3 duplicates found, 41 MB reclaimable
  ```

- Install for each supported method that really exists (package manager, release binary, from
  source).
- A commands table built from the real argument parser or `--help` output: `Command | What it
  does`. Exit codes and config file location if the code defines them.

### Infrastructure-only repository

- Hero: the architecture or deployment diagram, right under the header. It shows how each
  environment is really deployed: when staging and production take different paths (different
  tools, scripts or access methods), both are drawn.
- At a glance: cloud, regions, environments, the tool and its version, where state is kept
  (described, not the bucket name, in a public repo).
- An environments table (`Environment | Folder | How it is deployed | What is different`).
- Plan and apply commands, the CI/CD diagram, and guard rails (approvals, policies) from the code.
- Known gaps matter most here: ignored changes, open network rules, missing state locks, docs
  that describe an old deploy path.
- Check carefully for account IDs, bucket names, instance IDs, domains and internal hostnames
  before publishing.

### Native, desktop or mobile app

- Screenshots from images the repo already has, or ask the user for them. A web build or a
  Storybook can sometimes be driven with `capture_screenshots.py`; a native window cannot.
- Supported platforms and minimum versions from the build config (Xcode project, Gradle,
  electron-builder, Tauri config).
- Build and run instructions per platform, and a link to releases if there are any.

### Monorepo

- The root README is a map: a packages table (`Package | Path | What it does | Status`) and one
  diagram of how the packages depend on each other, taken from the workspace config and imports.
- A quick start for the whole repo (install once, run the main app).
- Each package keeps its own README with the details; the root links to them rather than
  repeating them.
