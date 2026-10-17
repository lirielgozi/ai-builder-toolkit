---
name: readme-writer
description: Writes or rewrites a repository's README, the front page of the repo, so a newcomer understands the project in 30 seconds: real screenshots of the running app, Mermaid diagrams of the build, the architecture (read from the actual infrastructure code) and the CI/CD pipeline, an at-a-glance table, a quick start from the real scripts, known gaps stated openly, and a render check in light and dark mode. Use it whenever the user wants to write, rewrite, improve, polish, restructure or modernize a README, make it amazing or beautiful, document a repo or project (including docs that help new hires understand what it is and what it creates), get a repo ready for an open-source launch, or add screenshots, badges or an architecture, flow or pipeline diagram to a README, in any language. Not for API reference docs, docstrings, CHANGELOGs, CONTRIBUTING guides, diagrams or screenshots meant for anything other than a README, or a one-line README fix such as a typo or a version bump.
---

# README writer

A great README answers four questions before the reader scrolls: what is this, what does it
look like, how do I run it, and how does it work. Everything else is detail that the reader can
open when they need it, usually on a linked page. This skill builds that page from what is
really in the repository, shows the real product, draws the real architecture, says what is
missing or surprising, and proves the result renders before handing it over.

## What is in this skill

| File | What it is | When to use it |
|---|---|---|
| `scripts/capture_screenshots.py` | Steady Playwright screenshots of a running app (desktop and phone) | Step 3, when the project has a UI |
| `scripts/to_webp.py` | Turns PNG/JPG shots into small WebP files with sizes and a budget check | Step 3, after capturing |
| `scripts/render_check.py` | Renders the README like GitHub in light and dark; checks diagrams, images, anchors and links; measures length; saves the first screen, the full page and each diagram as screenshots | Step 6, every time before calling it done |
| `references/readme-anatomy.md` | Section-by-section template with copy-ready snippets, the length budget, moving material into docs, and how to adapt it per project type | Step 2 and Step 5 |
| `references/mermaid-guide.md` | Diagram lessons with bad/good examples, a palette for both themes, example diagrams, and how to read infra and workflow files into a diagram | Step 4, before drawing anything |
| `references/screenshots.md` | Finding a Python with Playwright, running the app (and what to try when it does not run as-is), the shot spec, choosing and sizing shots, privacy | Step 3 |

All three scripts have `--help`, need Python 3.9+, and run on Windows, macOS and Linux. Paths
like `scripts/render_check.py` below are inside this skill's folder; run them by their full path
from the repository being documented.

## The rules that matter most

- **Every claim traces to a file, including the ones you carry over.** Commands come from real
  scripts (package.json, Makefile, pyproject, justfile, CI steps), versions from lockfiles and
  config, resource names from the infrastructure code. A sentence copied from the old README is
  a claim too, and old READMEs drift from the code. A README that is wrong is worse than a short
  one, because readers trust it and then lose an afternoon.
- **Never invent.** If something is unknown, leave it out or say plainly that it is not set up
  yet. No made-up benchmarks, user counts, badges for checks that do not exist, or features that
  are only planned.
- **Never fake a screenshot.** A mock-up presented as the product misleads. If the app cannot be
  run, use images the repo already has, real terminal output, or a diagram.
- **Keep every fact, in one place.** Status notes, decisions, warnings and setup quirks are often
  hard-won, so none is dropped silently. But each fact lives once: a summary table replaces the
  prose it summarises or links to it; it does not sit in front of the same text folded into
  `<details>`. Two copies make the page long, and sooner or later they disagree.
- **Short enough to skim.** Aim for a page a newcomer can skim in a few minutes: as a rough
  guide, under about 400 lines and 2,500 visible words. Go longer only when the user wants a
  single-page handbook. Restructuring a long README should make it shorter, so pure reference
  material moves into linked docs (Step 2).
- **Gotchas go on the page.** Anything a newcomer would trip over, and any place where the docs
  disagree with each other or with the code, belongs in the README. Notes to the user vanish
  with the conversation; the README is what the next person reads.
- **Render it and look at it.** Markdown that looks right in an editor often breaks on GitHub:
  a diagram with one bad character, an image path with the wrong case, an anchor that does not
  match. Step 6 catches these.
- **Leave no trace.** Temporary files, screenshots, virtual environments and servers live in a
  scratch folder outside the repo (the session's scratchpad if there is one, otherwise the system
  temp folder) and are removed or stopped at the end. Do not commit or push unless the user asks.

## Workflow

### 1. Survey the repo

Read before writing. The goal is a short list of facts, each with the file it came from.

| Learn | Where to look |
|---|---|
| What it is and who it is for | Existing README, docs/, package description fields, the app's own home page or `--help` text, repo description |
| How to run, build and test it | package.json scripts, Makefile, justfile, Taskfile, pyproject.toml, setup.cfg, Cargo.toml, go.mod, CMakeLists.txt, Gradle/Maven files, Dockerfile, compose files, Procfile, .devcontainer/, .tool-versions, .nvmrc |
| Layout | Top-level folders and the few files that matter most (entry points, config, data) |
| Infrastructure | Terraform/OpenTofu (`*.tf`), CDK, Pulumi, Kubernetes manifests, Helm charts, Ansible, serverless.yml, SAM templates, deploy scripts |
| CI/CD | `.github/workflows/*.yml`, Jenkinsfile, `.gitlab-ci.yml`, CircleCI, Azure Pipelines |
| Tests | Test folders, test config, what the CI actually runs |
| Visual assets | Logos, wordmarks, icons, existing screenshots (search for png/svg/webp/jpg outside build output). Reference them where they are rather than copying them. |
| Licence and status | LICENSE, CONTRIBUTING, SECURITY, CHANGELOG, open TODOs the old README lists |

If there is an existing README:

- List its facts (status, decisions, warnings, links, setup quirks) so you can check later that
  each one found a place, either in the new page or in a linked doc.
- Copy it to the scratch folder before you change anything, so Step 6 can compare lengths
  (`render_check.py --baseline`).
- Search the repo for links into it (`README.md#`). Headings that other files cite by anchor
  must keep working.

Collect gotchas as you read: a setting that is ignored after the first apply, two documents that
describe the same process differently, a script that disagrees with the config, an unsafe
default, a step that only works on one operating system. Each becomes an alert or a "Known
gaps" item in Step 5.

Note anything sensitive as you go (account IDs, bucket names, internal hostnames, personal
emails, local paths). Check whether the repo is public or might become public, and keep such
values out of the README unless they are already meant to be public.

When the purpose or audience is still unclear after reading, ask the user one short question
rather than guessing. Otherwise carry on; the user can correct the draft.

### 2. Plan the page

Read `references/readme-anatomy.md`. Pick the variant that fits (web app, library, CLI,
infra-only, native app, monorepo) and decide:

- **The hero:** what the user asked to see, if they named it (the deployment diagram, the
  screenshots). Otherwise a screenshot of the app if it has a UI, or the architecture diagram, a
  short real terminal session, or a code example with its output.
- **The first screen** (about the top 1000 px): the header (logo, tagline, badges), the hero and
  the key table. That is where a visitor decides whether to stay, so navigation does not go
  there: a contents list is one line of links separated by " · ", and GitHub has its own
  outline button.
- **The sections:** keep the ones the project can fill truthfully; skip the rest. A small
  library does not need an infrastructure section.
- **What moves out.** Sort the old README's material into what a newcomer needs (stays,
  condensed), short optional material (may go in one `<details>` block), and pure reference:
  per-component deep dives, full option tables, long procedures, check logs. Reference material
  moves to a linked doc such as `docs/<topic>.md` or the component's own README, with a one-line
  link from the README. Carry it over verbatim so nothing is lost; correct a wrong fact on the
  way if you find one, and say so in your notes. A heading other files cite by anchor stays, or
  becomes a short stub heading with the link.
- **The length:** check the plan against the budget in the rules, and against the old README.
- **The images:** a short list of shots that covers what was asked, and the 1 to 3 diagrams
  that explain the most: how it is built, how it is deployed or runs, how a change goes live.

### 3. Screenshots (when the project has a UI)

Read `references/screenshots.md` for the details. In short:

1. **Find a Python with Playwright** (the render check in Step 6 needs it too):

   ```bash
   python -c "import importlib.metadata as m; print(m.version('playwright'))"
   ```

   Use `python3` where `python` is not Python 3, and try the repo's own `.venv` next. If none has
   it, create a venv in the scratch folder, install `playwright` and `pillow`, then run
   `python -m playwright install chromium`. Tell the user before installing: Chromium is a
   download of about 150 MB.
2. **Run the app locally** with demo or seed data. If the Claude Code preview tools are
   available, add the project's dev command to `.claude/launch.json` and start it with
   `preview_start` (tell the user if you created that file). Otherwise start the dev command as a
   background process, wait until the port answers, and stop it when you are done.
3. **If it does not run as-is, try before declining.** The project's demo, fixture or mock mode,
   a stub backend, a static build, or its own screenshot script often get real screens. Use them
   when they need no real accounts, paid services or production data, and ask before downloading
   a large toolchain (a language runtime, container images). If it is still blocked, tell the
   user exactly what blocked it and how they can capture the shots.
4. **Write a shot spec** and capture:
   `python scripts/capture_screenshots.py --base-url http://localhost:PORT --spec shots.json --out <scratch>/shots`
   Desktop shots are 1440x900 at device scale 2; phone shots are 390x844 at scale 3. Cover the
   request: "desktop and mobile" means each main page in both views, or a stated reason why one
   is missing.
5. **Convert** into the repo:
   `python scripts/to_webp.py <scratch>/shots --out docs/images`
   (desktop 1600 px wide, phone about 560 px, quality 84, descriptive kebab-case names). Any
   Python with Pillow can run it. Aim for under about 1 MB of new images.

   **Existing files are the user's**, because they may be linked from elsewhere (other docs,
   issues, a website) and the user may want to keep them. Give new images new names, or ask
   before replacing a file that exists (`to_webp.py` replaces files with the same name). Do not
   delete images the new README no longer uses: list them and let the user decide, unless the
   user asked for a cleanup.
6. **Look at every image** before using it: no spinners, error overlays, cookie banners,
   half-loaded fonts, real personal data, secrets or tokens.

In the README, phone shots display at least about 250 px wide (smaller is unreadable), every
caption names the page and its route, and the hero is not repeated in the tour.

No UI, or a native app that cannot be driven? Use real terminal output in a code block, images
the repo already has, or make the architecture diagram the hero. Ask the user for screenshots of
a native app rather than drawing one.

### 4. Diagrams

Read `references/mermaid-guide.md` before drawing. GitHub renders Mermaid natively, so diagrams
stay as text in the README and are easy to keep current. Draw from the code, not from memory:

- **Build or flow:** inputs, the build tool, outputs, taken from the build scripts.
- **Architecture:** from the infrastructure code. Name the real resources and services; put the
  details the diagram cannot hold into a "Piece | What it does" table under it.
- **CI/CD:** from the workflow files and deploy scripts: triggers, jobs, `needs:` order, gates,
  environments.

The lessons that cost the most time, and why they matter:

- **The headline diagram shows every real path.** If staging and production are deployed
  differently, both paths are drawn, because the 30-second reader trusts the top diagram and
  never opens the collapsed correction. Planned or not-yet-built parts are visibly different
  (grey, dashed) and labelled as planned.
- **Width is the enemy.** GitHub scales a diagram down to the column (about 830 px on a repo's
  home page), so a long left-to-right chain ends up with unreadable text. Prefer `TB`, or short
  rows of about four nodes, or group steps into subgraphs.
- **One diagram per question.** Build, runtime and change flow read better as three small
  diagrams than one tall one.
- **A subgraph's `direction` is ignored** when its nodes link to nodes outside it. Link
  subgraph to subgraph instead, so each stage keeps its own direction.
- **Keep subgraph titles short, and keep edges off them.** Long titles overlap the nodes below,
  and an edge drawn through a title makes it unreadable; re-route it (see the guide).
- **Pale fills, mid-tone strokes, dark text** (`color:#1B1530`) in every classDef, so nodes read
  in both themes; GitHub switches the Mermaid theme with the reader's setting. Then open the
  dark render of every diagram and adjust anything that looks out of place.
- **Quote labels** that contain punctuation, use `<br/>` for line breaks, and avoid click
  handlers and icon fonts (GitHub does not run them).

### 5. Write the README

Follow the layout in `references/readme-anatomy.md`, adapted to the project. The usual order:
header (existing logo, tagline, a few truthful badges), hero, one-line contents, at a glance,
screenshot tour, quick start, how it is built, architecture, how a change goes live,
infrastructure as code, tests, status with known gaps, further reading.

Write for someone skimming:

- Plain, short sentences. One idea each. Name things the way the code names them.
- Bold only the one fact in a sentence that matters most, or the lead of a caption or bullet.
- Commands in fenced blocks with a language tag, copied from the real scripts, with a word on
  where to run them. The quick start is the shortest path that really works: run it yourself
  when that is quick and safe (no deploys, no paid services, no real accounts), and otherwise
  list it as unverified.
- Link to files, folders and docs instead of describing them at length.
- Tables have real header cells (`| Topic | Detail |`); an empty header row renders as a blank
  grey band.
- Use a GitHub alert (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`; no other
  types exist) for the one or two things that silently break or cost money. More than that and
  they stop being noticed; the other gotchas go in a short "Known gaps" list in the status
  section.
- `<details>` is for short optional material that appears nowhere else on the page (first-time
  setup, troubleshooting), with a blank line after `</summary>` so the Markdown inside renders.
  It is not a place for a second copy, and long reference material belongs in a linked doc.
- Every image gets alt text that says what it shows.

GitHub cleans the HTML in a README: it removes `style` and `class` attributes, `<style>`,
`<script>` and `<iframe>`. Use `align`, `width` and `height` attributes instead, and HTML tables
for image grids. Paths are case-sensitive on GitHub even when the local disk is not.

### 6. Verify

Run the render check with the Python that has Playwright (Step 3.1 shows how to find or make
one, even for a project without a UI):

```bash
python scripts/render_check.py README.md --out <scratch>/render --baseline <scratch>/old-README.md
```

Leave out `--baseline` for a new README. The check treats the Markdown as untrusted: it renders it in a
headless browser with network limited to the pinned CDN files (remote images are reported as not
checked). It renders the README like GitHub (pinned github-markdown-css, marked, DOMPurify and
Mermaid from a CDN, so it needs network access), in light and dark, without writing anything into the repo or starting a server. It exits non-zero when a
diagram does not draw or its text would render below 11 px, an image does not load, an
`#anchor` matches no heading, a relative link points at a missing file, or an alert uses an
unknown type. Its warnings (`--help` lists them) include the first screen and length: over
about 2,500 visible words or 500 lines, more words folded into `<details>` than visible, or a
long README that grew. They also include image weight: images new or changed in the working
tree over about 1 MB. Images already committed are reported as a note, since this change does
not add them, and become a warning only above about 5 MB. The JSON summary gives lines, visible
and total words and `<details>` blocks, beside the old README's, and the image weight split
into new or changed and already committed.

Fix every error and rerun. Then look, because a check cannot judge taste:

- Open `first-screen-light.png` and `first-screen-dark.png` first, and judge the first screen
  from them: the header, the hero and the key table, nothing tall in between.
- Open `readme-light.png` and `readme-dark.png` for the overall page, and the `-partNN.png`
  slices to read it at real size.
- Open each `-diagram-N.png` crop in both themes: text comfortable to read, no edge through a
  title, nothing glaring in dark mode.

Then read the page once more for agreement with itself and the code. Look for any fact stated
twice (a status line, a table row and a paragraph saying the same thing), keep one, and check
every count and list (tests, components, environments, options) against the build files and
code, the carried-over text as much as the new.

Warnings are judgement calls; fix them unless there is a reason not to, and mention that reason.

### 7. Finish

- Remove the scratch screenshots and stop any server you started. Delete a venv you created
  unless the user wants to keep it (the Chromium download stays in Playwright's cache).
- Do not commit or push unless the user asks. If they do, follow their branch and pull request
  conventions.
- Show the user the rendered result: the first-screen and full-page screenshots in light and
  dark (open them so they appear in the conversation, or give their paths), the length before
  and after, and the list of new or changed files with image sizes, including any docs that
  received moved material.
- Always report every existing file you replaced or removed. List the existing images the new
  README no longer uses and let the user decide whether to keep them; delete them only if the
  user asked for a cleanup, since they may be linked from elsewhere.
- List what you could not verify: claims you could not trace, shots you could not take, a CI
  badge that will not render for anonymous viewers of a private repo, and the fact that GitHub's
  own Mermaid version can differ slightly from the one the check uses (glance at it on GitHub
  after pushing). Your notes summarise; anything a reader of the repo needs is already in the
  README.

## Quality bar

Before handing over, the README should pass all of these:

- From the first screen alone, a newcomer can say what the project is and what it looks like,
  and sees what the user asked for.
- It is within the length budget, or the user asked for a handbook; a long README that was
  restructured came out shorter.
- Each fact appears once, and the page agrees with itself and with the code.
- The quick start works as written, on a clean checkout, with the tools it lists.
- The headline diagram shows every real path; every diagram names real things from the code and
  reads comfortably in light and dark.
- Gotchas and contradictions are on the page, as an alert or a "Known gaps" item.
- Nothing from the old README's facts went missing, and every anchor other files cite still works.
- `render_check.py` passes, and you have looked at the screenshots yourself.
