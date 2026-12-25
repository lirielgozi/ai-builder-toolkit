<h1 align="center">dev-skills</h1>

<h3 align="center">Agent skills for software work, for Claude Code and other agents that load skills.</h3>

<p align="center">
  Each skill is a folder with a <code>SKILL.md</code> that the agent loads when a request matches it.
  <b>secure-by-design</b> builds security, reliability, privacy and legal rules into new websites and
  projects, each with a test. <b>readme-writer</b> writes a README from what is really in a repository
  and proves it renders. It wrote this one.
</p>

<p align="center">
  <a href="https://agentskills.io"><img alt="Format: Agent Skills" src="https://img.shields.io/badge/Format-Agent%20Skills-6E56CF"></a>
  <img alt="Claude Code skills" src="https://img.shields.io/badge/Claude%20Code-skills-D97757?logo=claude&logoColor=white">
  <img alt="Scripts: Python 3.9+" src="https://img.shields.io/badge/Scripts-Python%203.9%2B-3776AB?logo=python&logoColor=white">
  <img alt="Diagrams: Mermaid" src="https://img.shields.io/badge/Diagrams-Mermaid-FF3670?logo=mermaid&logoColor=white">
</p>

```mermaid
flowchart LR
    subgraph read["Read"]
        direction TB
        survey["1 · Survey the repo<br/>facts, each with its file"]
        plan["2 · Plan the page<br/>hero · sections · length"]
        survey --> plan
    end
    subgraph show["Show"]
        direction TB
        shots["3 · Screenshots<br/>when there is a UI"]
        diagrams["4 · Diagrams<br/>Mermaid, from the code"]
        shots --> diagrams
    end
    subgraph prove["Write and prove"]
        direction TB
        write["5 · Write README.md"]
        check{{"6 · Render check<br/>light · dark"}}
        finish(["7 · Finish<br/>clean up · report"])
        write --> check
        check -- "fix what it found" --> write
        check -- "clean" --> finish
    end
    read --> show --> prove

    classDef later stroke:#8A94A6,stroke-dasharray:5 4
    classDef data fill:#D9FBF5,stroke:#14B8A6,color:#1B1530
    class shots later
    class check data
```

<p align="center"><sub><b>readme-writer</b>, step by step. Dashed: only when the project has a UI to capture.</sub></p>

<p align="center">
  <a href="#skills">Skills</a> ·
  <a href="#how-secure-by-design-works">How secure-by-design works</a> ·
  <a href="#how-readme-writer-works">How readme-writer works</a> ·
  <a href="#what-a-readme-made-with-it-looks-like">Example</a> ·
  <a href="#install">Install</a> ·
  <a href="#repository-layout">Layout</a> ·
  <a href="#adding-a-skill">Adding a skill</a> ·
  <a href="#status">Status</a>
</p>

## Skills

| Skill | When it triggers |
|---|---|
| [**readme-writer**](skills/readme-writer/SKILL.md)<br>Writes or rewrites a README from what is really in the repo, with real screenshots, diagrams drawn from the code and a render check. | You ask to write, rewrite, polish or restructure a README, document a repo, or add screenshots, badges or a diagram to one. Not for API docs, changelogs, contributing guides or a one-line fix. |
| [**secure-by-design**](skills/secure-by-design/SKILL.md)<br>Puts security, reliability, privacy and legal rules into the spec of a new website or project, each with a test and a source, and keeps the rules up to date. | You start a project, app, API or plain website, write a spec or plan, add login, payments, uploads, email or AI, ask if something is safe to launch, or bring a reel or article to check. English or Hebrew. Not for testing other people's systems, legal advice or reviewing one diff. |

## How secure-by-design works

A feature can exist and still not protect: a login that works is no help if the pages behind it also
open without it. So every rule has a **test**, next to the reason, the source and the date the source
was last checked. The skill has four modes:

| Mode | What you get |
|---|---|
| **SPEC** | A few questions, then a "Security, reliability, privacy and legal" section with only the rules that apply, an acceptance test for each, and a list of what does not apply and what would change that. It opens in plain words for the owner: what could happen, what to decide, what it costs. |
| **BUILD** | Safe defaults, and the rule's test written with the feature. |
| **AUDIT** | What protects the project, what has a hole, what works but has no test, and what could not be checked, with `file:line` evidence and the real problems ranked. Read-only, and it never touches a live system without your yes. |
| **LEARN** | A claim from a video or article, or a bug you found, checked against a primary source. Rule changes always arrive as a pull request for you to decide on. The skill never merges them. |

**Plain websites have a short path.** A marketing site, portfolio or landing page with a contact form
gets [a spec section of about a page](skills/secure-by-design/references/site-path.md) with the 8 to 10
decisions that matter. Everything else moves to
[a launch checklist](skills/secure-by-design/references/site-launch-checklist.md) whose checks need no
test system.

| Piece | What it does |
|---|---|
| [`references/rules-*.md`](skills/secure-by-design/references) | 86 rules in eight areas: website, reliability, access, login, traffic, input, secrets and infrastructure, AI. |
| [`references/legal-*.md`](skills/secure-by-design/references) | 52 privacy and legal rules: common ones, Israel, EU and UK, Germany, US. Each names the place, the threshold and when a lawyer is needed. |
| [`references/mode-*.md`](skills/secure-by-design/references) | How SPEC, AUDIT and LEARN work, with templates. |
| [`rejected-claims.md`](skills/secure-by-design/references/rejected-claims.md), [`changelog.md`](skills/secure-by-design/references/changelog.md) | Claims that were refuted, so they do not come back, and what changed when. |
| [`scripts/rules_check.py`](skills/secure-by-design/scripts/rules_check.py) | Checks the rule files, finds rules by tag, prints chosen ones, and lists those due for a new look (after 90 days for legal rules, amounts and versions, 180 for the rest). |

It is information to build by, not legal advice.

## How readme-writer works

The diagram at the top is the seven steps of [`SKILL.md`](skills/readme-writer/SKILL.md). The
render check runs again after every fix, and the agent looks at its screenshots itself before it
finishes. These are the files it works with:

| Piece | What it does |
|---|---|
| [`scripts/capture_screenshots.py`](skills/readme-writer/scripts/capture_screenshots.py) | Takes steady Playwright screenshots of a running app from a JSON shot spec: desktop 1440×900 at scale 2, phone 390×844 at scale 3, with animations off and fonts loaded. |
| [`scripts/to_webp.py`](skills/readme-writer/scripts/to_webp.py) | Turns PNG and JPG shots into small WebP files (desktop 1600 px wide, phone 560 px, quality 84), drops EXIF and XMP metadata, and warns when a folder passes about 1 MB. |
| [`scripts/render_check.py`](skills/readme-writer/scripts/render_check.py) | Renders the README like GitHub in light and dark. **Fails** on a diagram that does not draw or whose text falls below 11 px, a broken image, anchor or relative link, or an unknown alert type. Warns on length, image weight and a first screen with no picture, and saves the first screen, the full page and each diagram as PNGs. |
| [`references/`](skills/readme-writer/references) | What the agent reads at each step: the section-by-section layout (`readme-anatomy.md`), diagram lessons and a two-theme palette (`mermaid-guide.md`), and how to capture shots (`screenshots.md`). |

## What a README made with it looks like

This README, before and after, as `render_check.py` draws it in GitHub's 830 px column:

<table>
  <tr>
    <td colspan="2"><img src="docs/images/before-stub-readme.webp" alt="The old README: the heading dev-skills and one line of text" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><b>Before.</b> The two-line README the repository started with.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/after-first-screen-light.webp" alt="The first screen of this README in light mode: header, badges, workflow diagram and skills table" width="100%"></td>
    <td width="50%"><img src="docs/images/after-first-screen-dark.webp" alt="The same first screen in dark mode" width="100%"></td>
  </tr>
  <tr>
    <td><b>After, light.</b> The first screen of this page as first published.</td>
    <td><b>After, dark.</b> The same, in GitHub's dark theme.</td>
  </tr>
</table>

The skill picks from a fixed set of layout devices and keeps only those the project can fill
truthfully:

| Device | What it is for |
|---|---|
| **Header** | The project's own logo if it has one, a one-sentence tagline and three to six badges that are true. |
| **Hero** | The picture the reader asked for: a screenshot of the app, or a diagram when there is no UI. |
| **Tour grid** | An HTML table of screenshots, two to a row, each caption naming the page and its route; phone shots at least 250 px wide. |
| **Diagrams** | Mermaid drawn from the code: the build, the architecture from the infrastructure code, the CI/CD pipeline. |
| **Alerts** | One or two GitHub alerts, for what silently breaks or costs money. |
| **Details** | Short optional material that appears nowhere else on the page. |
| **Checklist** | A status task list, then a short list of known gaps. |

It also carries the lessons that cost the most time to learn:

- **Diagram width.** GitHub scales a diagram down to the column, so a long left-to-right chain
  ends up with text too small to read. The check fails any diagram whose text drops below 11 px.
- **Subgraph direction.** Mermaid ignores a subgraph's `direction` when its nodes link outside
  it. Link subgraph to subgraph instead, as the diagram at the top does.
- **Theme-safe colours.** A pale fill, a mid-tone stroke and dark text (`color:#1B1530`) in every
  class, so nodes read in GitHub's light and dark themes.
- **Every claim traced to the repo.** Commands come from the real scripts, versions from config,
  resource names from the infrastructure code. No invented badges or features, no faked
  screenshots.

## Install

```bash
git clone https://github.com/lirielgozi/dev-skills.git
cd dev-skills
bash install.sh
```

Windows (PowerShell):

```powershell
git clone https://github.com/lirielgozi/dev-skills.git
cd dev-skills
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

`-ExecutionPolicy Bypass` applies to that one run only. It is needed where running scripts is
disabled, which is the default on Windows.

> [!IMPORTANT]
> Restart Claude Code after installing. Skills load at startup, so a session that was already
> running does not see a new skill.

| Option | Effect |
|---|---|
| (none) | Link into `~/.claude/skills`, for every project |
| `--copy` / `-Copy` | Copy instead of link |
| `--project` / `-Project` | Install into `./.claude/skills` of the current directory |
| `--force` / `-Force` | Install even where a real folder (not a link) has a skill's name: the old folder is moved to `<name>.bak-<timestamp>` beside it, never deleted |

The installer links rather than copies, so an edit here or a `git pull` reaches every project
without reinstalling. On Windows, `install.ps1` tries a symlink and falls back to a directory
junction, which needs neither Developer Mode nor an elevated shell. In Git Bash on Windows,
`ln -s` makes a plain copy unless native symlinks are enabled; `install.sh` says so when it
happens, and `install.ps1` is the way to get a link there.

Running it again is safe. It only touches entries named like a skill in this repo: a link is
removed as a link, so the files it points to stay. A real folder of that name (such as an earlier
`--copy` install, or your own skill) is left as it is: the installer skips that skill, says why
and exits non-zero. Rerun with `--force` / `-Force` to move the folder to a timestamped backup and
install.

**What secure-by-design's script needs.** Python 3.9 or later and nothing else.

**What readme-writer's scripts need.** The skill itself is Markdown. Its scripts need:

| Needs | For |
|---|---|
| Python 3.9 or later | All three scripts |
| Playwright for Python, with its Chromium | `capture_screenshots.py` and `render_check.py` |
| Pillow, with WebP support | `to_webp.py` |
| Network access to `cdn.jsdelivr.net` and `cdnjs.cloudflare.com` | `render_check.py`, which loads github-markdown-css, marked, DOMPurify and Mermaid from them (pinned, with integrity hashes; every other request is blocked) |

They can live in different Python environments. The agent looks for a Python that has
Playwright (the default one, then the project's own `.venv`) and tells you before it installs
Chromium, a download of about 150 MB.

<details>
<summary><b>Installing the Python packages yourself</b></summary>

```bash
python -m pip install playwright pillow
python -m playwright install chromium
```

Use `python3` where `python` is not Python 3, and preferably a virtual environment outside the
repository you are documenting. Each script has `--help`.
</details>

## Repository layout

```
install.sh, install.ps1    link or copy every skill into Claude Code
skills/
  readme-writer/
    SKILL.md               the workflow and rules the agent follows
    scripts/               the three scripts above
    references/            guides the agent reads at each step
  secure-by-design/
    SKILL.md               the four modes and which rules to load
    scripts/               the rule checker and its tests
    references/            the rules by area, the mode guides, the changelog
docs/images/               the screenshots on this page
```

## Adding a skill

1. Make a folder `skills/<name>/` with a `SKILL.md` at its root. Its frontmatter needs `name`
   (lowercase letters, digits and hyphens, the same as the folder name) and `description`, which says what the
   skill does and when to use it. The agent reads the description to decide when to load it.
2. Put what the skill reads next to it: `references/` for longer guidance, `scripts/` for code it
   runs.
3. Run the installer again and restart Claude Code. The installer picks up every folder in
   `skills/` that has a `SKILL.md` and skips the rest.
4. Add a row to the [Skills](#skills) table.

## Status

- [x] `readme-writer`, with three scripts and three reference guides
- [x] `secure-by-design`, with 138 rules, a rule checker and its tests
- [x] Installers for macOS, Linux and Windows
- [ ] A licence: none has been chosen yet, so there is no LICENSE file
- [ ] More skills

**Known gaps**

- Seven of `secure-by-design`'s rules are only partly verified, and `rules_check.py` lists what is
  open. Its Hebrew law texts are a public copy, not the official one. US state laws beyond
  California and Illinois, and national rules of EU countries other than Germany, are not covered.
- `render_check.py` pins Mermaid 11.4.1, github-markdown-css 5.5.1 and marked 12.0.2. GitHub runs
  its own Mermaid version, which can draw a diagram slightly differently, so look at the README
  on GitHub after pushing. The check also does not reproduce footnotes, math or emoji shortcodes.
- `to_webp.py` treats any portrait image up to 1300 px wide as a phone shot and shrinks it to
  560 px. `render_check.py`'s first-screen renders (944×1000) match that rule, so convert them
  with `--no-auto-phone`, as the images on this page were.

## Further reading

- [Agent Skills](https://agentskills.io): the open format these folders follow, and its
  [specification](https://agentskills.io/specification).
- [Skills in Claude Code](https://code.claude.com/docs/en/skills): where Claude Code finds skills
  and how it decides to use one.
- [Creating diagrams](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams):
  GitHub's Mermaid support.
- [anthropics/skills](https://github.com/anthropics/skills): Anthropic's example skills.
