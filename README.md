<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.webp"><img src="docs/images/banner-light.webp" alt="A blue plastic model kit on a desk, with the words AI Engineer Toolkit and small tools on the frame" width="100%"></picture>
</p>

<h3 align="center">Skills for Claude Code that you install once and use in every project.</h3>

<p align="center">
  <a href="#install"><img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-1546e0"></a>
  <a href="#status"><img alt="Tested on Windows and Linux" src="https://img.shields.io/badge/Tested%20on-Windows%20%7C%20Linux-0b7285"></a>
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/Licence-MIT-0f7a4d"></a>
  <a href="#add-a-skill"><img alt="Add a skill" src="https://img.shields.io/badge/Your%20idea-add%20a%20skill-ffcf2e"></a>
</p>

A skill is a set of instructions that Claude loads when your request matches it. These cover the parts of a
project that are easy to get wrong: safety, design, cloud setup and the README.

## A project from start to finish

What you might say at each step, and what happens then:

1. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-secure-by-design-dark.webp"><img src="docs/images/icon-secure-by-design-light.webp" alt="Padlock icon" width="22" align="absmiddle"></picture> **[secure-by-design](#secure-by-design)** “New project: a site for a dance studio with a contact form”<br>Asks a few questions, then writes the rules that apply into the plan.
2. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-ui-craft-dark.webp"><img src="docs/images/icon-ui-craft-light.webp" alt="Cursor icon" width="22" align="absmiddle"></picture> **[ui-craft](#ui-craft)** “Build the pricing page”<br>Settles the look first, then builds the page.
3. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-infra-as-code-dark.webp"><img src="docs/images/icon-infra-as-code-light.webp" alt="Folder icon" width="22" align="absmiddle"></picture> **[infra-as-code](#infra-as-code)** “Set up the bucket, the queue and a stage environment”<br>Writes the code and stops before anything is created.
4. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-secure-by-design-dark.webp"><img src="docs/images/icon-secure-by-design-light.webp" alt="Padlock icon" width="22" align="absmiddle"></picture> **[secure-by-design](#secure-by-design)** “Is this safe to launch?”<br>Checks the project and ranks the real problems.
5. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-readme-writer-dark.webp"><img src="docs/images/icon-readme-writer-light.webp" alt="Page icon" width="22" align="absmiddle"></picture> **[readme-writer](#readme-writer)** “Write a README with screenshots”<br>Runs the app, takes the pictures and writes the page.

You can start at any step, also in a project that already exists.

## Install

> [!NOTE]
> The repository is private for now, so the terminal lines below do not work yet. The plugin commands work
> for accounts with access. For the terminal, clone the repository and run `bash get.sh`, or on Windows
> `powershell -ExecutionPolicy Bypass -File .\get.ps1`.

**Inside [Claude Code](https://code.claude.com/docs/en/overview)**, type these two lines, one at a time:

```text
/plugin marketplace add lirielgozi/ai-engineer-toolkit
/plugin install toolkit@ai-engineer-toolkit
```

**Or from a terminal.** Pick one way, not both, or every skill is loaded twice.

macOS and Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/lirielgozi/ai-engineer-toolkit/main/get.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/lirielgozi/ai-engineer-toolkit/main/get.ps1 | iex
```

Then restart Claude Code and ask for what you need in your own words. To call a skill by name, type a slash
and choose it from the list.

<details>
<summary><b>Plugin: one skill, updates</b></summary>

To take only one skill, use its name: `/plugin install ui-craft@ai-engineer-toolkit`. If Claude Code asks for
it, run `/reload-plugins`.

To update, run `claude plugin update toolkit@ai-engineer-toolkit` in a terminal, or open `/plugin`, go to
Marketplaces and turn on auto-update for this one.
</details>

<details>
<summary><b>Terminal: choose skills, update, uninstall</b></summary>

The script keeps the toolkit in `~/.claude/ai-engineer-toolkit` and links the skills into `~/.claude/skills`.
It needs no admin rights, sends no usage data and never touches a skill folder it did not make. You can read
[get.sh](get.sh) and [get.ps1](get.ps1) first. Without git, it downloads an archive instead.

| What you want | macOS and Linux | Windows |
|---|---|---|
| Only some skills | `--skill ui-craft` | `-Skill ui-craft` |
| See what is there | `--list` | `-List` |
| Update what is installed | `--update` | `-Update` |
| Stay on a branch or a tag | `--version NAME` | `-Version NAME` |
| Follow the newest again | `--version latest` | `-Version latest` |
| See what would happen | `--dry-run` | `-DryRun` |
| Remove it | `--uninstall` | `-Uninstall` |

Options go at the end of these lines:

```bash
curl -fsSL https://raw.githubusercontent.com/lirielgozi/ai-engineer-toolkit/main/get.sh | bash -s -- --skill ui-craft
```

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/lirielgozi/ai-engineer-toolkit/main/get.ps1))) -Skill ui-craft
```
</details>

<details>
<summary><b>Clone: work on the skills yourself</b></summary>

Clone the repository and run `bash install.sh`, or on Windows
`powershell -ExecutionPolicy Bypass -File .\install.ps1`. The skills then link to your clone, so an edit there
is live after a restart, and `git pull` updates them.

| `install.sh` | `install.ps1` | Effect |
|---|---|---|
| `--skill NAME` | `-Skill NAME` | Installs only this skill |
| `--copy` | `-Copy` | Copies the skills, so later edits and pulls do not reach them |
| `--project` | `-Project` | Installs into `.claude/skills` of the folder you run it from |
| `--force` | `-Force` | Replaces a real folder that has a skill's name, after moving it to `skills-backup` next to the skills folder |

Both use `CLAUDE_CONFIG_DIR` when it is set. Without the force option they skip a real folder and tell you. On
Windows use `install.ps1`, because `install.sh` in Git Bash usually makes copies and not links.
</details>

<details>
<summary><b>What the skills need to run</b></summary>

The skills are mostly Markdown. Only their scripts need something more, and Claude runs those for you.

| Skill | It needs |
|---|---|
| `secure-by-design`, `ui-craft` | Python 3.9 or later |
| `infra-as-code` | OpenTofu or Terraform 1.11 or later, and Python 3.9 or later. AWS credentials only for a real plan or apply |
| `readme-writer` | Python 3.9 or later, Playwright with Chromium (about 150 MB), Pillow, and network access to two CDNs for the render check |

To install the readme-writer packages yourself (use `python3` where `python` is not Python 3):

```bash
python -m pip install playwright pillow
python -m playwright install chromium
```
</details>

## The skills

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="#secure-by-design"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-secure-by-design-dark.webp"><img src="docs/images/skill-secure-by-design-light.webp" alt="Rule AC-03, a test walks every route without a session. Four of five pages answered as planned and /export opened to anyone. After the fix the test passes." width="100%"></picture></a>
      <br><b><a href="#secure-by-design">secure-by-design</a></b><br>Safe to launch, with a test for every rule
    </td>
    <td width="50%" valign="top">
      <a href="#ui-craft"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-ui-craft-dark.webp"><img src="docs/images/skill-ui-craft-light.webp" alt="Interface parts from the library: a price plan with the middle one raised, a pool season ticket, a switch, tabs and a blue button" width="100%"></picture></a>
      <br><b><a href="#ui-craft">ui-craft</a></b><br>Pages and app screens with a look of their own
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="#infra-as-code"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-infra-as-code-dark.webp"><img src="docs/images/skill-infra-as-code-light.webp" alt="A folder tree with bootstrap, modules, shared, stage and prod beside a plan for stage: 17 to add, 0 to change, 0 to destroy" width="100%"></picture></a>
      <br><b><a href="#infra-as-code">infra-as-code</a></b><br>Cloud setup you can read before it runs
    </td>
    <td width="50%" valign="top">
      <a href="#readme-writer"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-readme-writer-dark.webp"><img src="docs/images/skill-readme-writer-light.webp" alt="Before: a README with a name and one line. After: the same project with a picture of the app, badges and a short table." width="100%"></picture></a>
      <br><b><a href="#readme-writer">readme-writer</a></b><br>A front page people understand
    </td>
  </tr>
</table>

<sub>Click a picture to read about the skill.</sub>

## secure-by-design

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-secure-by-design-dark.webp"><img src="docs/images/icon-secure-by-design-light.webp" alt="Padlock icon" width="28" align="absmiddle"></picture> **A login can work and still protect nothing, if the pages behind it open without it.**

- **What you get:** the security, reliability, privacy and legal rules that fit your project, each with a test
  that can fail.
- **Use it** when you start a project, add login, payments or uploads, and before a launch.
- **Say** “Is this safe to launch?”

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-secure-by-design-dark.webp"><img src="docs/images/skill-secure-by-design-light.webp" alt="Rule AC-03, a test walks every route without a session. Four of five pages answered as planned and /export opened to anyone. After the fix the test passes." width="100%"></picture>

<sub>A real run of one rule on a small sample app, before and after the fix.</sub>

It writes the rules into a plan, builds with safe defaults, or audits what you have. An audit only reads, and
names the file and line. A plain website gets
[a short path](skills/secure-by-design/references/site-path.md) of about a page. Legal rules cover Israel, the
EU and UK, Germany and the US, each with its source and the date it was last checked. It also understands
requests in Hebrew.

**Not for** testing other people's systems, reviewing a single diff or legal advice.

[Read the skill](skills/secure-by-design/SKILL.md) · [Browse the rules](skills/secure-by-design/references)

## ui-craft

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-ui-craft-dark.webp"><img src="docs/images/icon-ui-craft-light.webp" alt="Cursor icon" width="28" align="absmiddle"></picture> **A page looks generated when nobody made a decision about it.**

- **What you get:** a look chosen for your subject, then careful spacing, states and motion.
- **Use it** when you build a page or an app screen, or when one feels generic or cheap.
- **Say** “Make this button feel better”

<img src="docs/images/ui-craft-parts.gif" alt="Six interface parts in motion: a like button whose count rolls up, an upload button that turns into a progress bar, tabs with a gliding highlight, an apple flying into a cart, a switch turning on and a deleted message coming back with Undo" width="100%">

<sub>Six parts from the library, recorded on its demo page.</sub>

The library has more than 50 snippets in plain HTML, CSS and script, with nothing to install. Each one says
when to use it and when not to. To try them, open
[`skills/ui-craft/demo/index.html`](skills/ui-craft/demo/index.html) in a browser after cloning.

<img src="docs/images/ui-craft-bento.webp" alt="A bento grid for a bike shop: a large bicycle tile beside smaller tiles with colours, prices, a date, the weather, opening days and a map" width="100%">

<sub>One snippet, the bento grid. In the demo you drag its edge and it goes from four columns to one. The bike shop is made up.</sub>

[A script](skills/ui-craft/scripts/audit_ui.py) looks for the usual signs of a generated page in your code. If
your project has its own design system, that system wins.

**Not for** README files, infographics, charts or slide decks.

[Read the skill](skills/ui-craft/SKILL.md) · [Browse the snippets](skills/ui-craft/references/snippets.md) ·
[Credits for the ideas](skills/ui-craft/references/sources.md)

## infra-as-code

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-infra-as-code-dark.webp"><img src="docs/images/icon-infra-as-code-light.webp" alt="Folder icon" width="28" align="absmiddle"></picture> **Cloud settings made by hand live in one person's memory. This writes them down.**

- **What you get:** AWS setup as [OpenTofu](https://opentofu.org) or Terraform code, in the same folders in
  every project, with tests that create nothing.
- **Use it** when you set up a project's cloud, add an environment, read a plan or fix state.
- **Say** “Why does the plan want to replace this?”

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-infra-as-code-dark.webp"><img src="docs/images/skill-infra-as-code-light.webp" alt="A folder tree with bootstrap, modules, shared, stage and prod beside a plan for stage: 17 to add, 0 to change, 0 to destroy" width="100%"></picture>

<sub>The starter's folders, and the plan for its storage module. It was planned against a mock of AWS.</sub>

- **You decide what runs.** Claude shows what a plan would delete or replace, and applies exactly that plan
  only after your yes.
- **State that survives mistakes.** One S3 bucket per account and one state per folder, with locking,
  encryption and old versions to go back to.
- **No secrets in state.** The code knows a secret's name and never its value.
- **No surprise on the bill.** Costly parts are off by default, with the price beside the switch.

It brings [a starter to copy](skills/infra-as-code/templates/terraform/README.md) and
[a script](skills/infra-as-code/scripts/check_iac.py) that finds gaps, such as state without a lock or an admin
port open to the internet. In a repository that already has infrastructure code, your conventions win.

**Not for** CDK, CloudFormation, Pulumi or Kubernetes files.

[Read the skill](skills/infra-as-code/SKILL.md) · [See the structure and its reasons](skills/infra-as-code/references/structure.md)

## readme-writer

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-readme-writer-dark.webp"><img src="docs/images/icon-readme-writer-light.webp" alt="Page icon" width="28" align="absmiddle"></picture> **It reads the repository before it writes a word.**

- **What you get:** commands from the real scripts, diagrams from the real code and pictures from the running
  app.
- **Use it** before other people read or join the repository.
- **Say** “Add screenshots and an architecture diagram to the README”

**Before.** The README of Bin night, a small sample app made for this page:

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-before-dark.webp"><img src="docs/images/readme-before-light.webp" alt="The old README of the sample app: the name bin-night and one line of text" width="100%"></picture>

**After.** The first screen of the page the skill's steps produced:

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-after-dark.webp"><img src="docs/images/readme-after-light.webp" alt="The new README of the sample app: a title, one sentence, badges, a screenshot that shows the food and plastic bins going out tonight, and a short table" width="100%"></picture>

Then it renders the page the way GitHub does, in light and dark, and fixes what broke.
[The render check](skills/readme-writer/scripts/render_check.py) fails on a diagram that does not draw, a
missing image or a broken link inside the repository. What the skill cannot trace to a file, it leaves out or
says is unknown. This page was made the same way.

**Not for** API reference, changelogs, contributing guides or fixing one typo.

[Read the skill](skills/readme-writer/SKILL.md) · [See the page layout it follows](skills/readme-writer/references/readme-anatomy.md)

## Add a skill

1. Create `skills/<name>/SKILL.md`. Its frontmatter needs `name`, the same as the folder, and `description`,
   which says what the skill does and when to use it. Claude reads the description to decide when to load it.
2. Put longer guidance in `references/` and code in `scripts/` beside it.
3. Run `python scripts/marketplace.py --write`. It puts the skill in the plugin list. Without `--write`, the
   same script fails when the list is out of date.
4. Give it a colour and a picture. [`palette.json`](docs/images/src/palette.json) holds the next free colour, and
   the top of [`build.py`](docs/images/src/build.py) explains the four steps.
5. Add it to this page: a cell in the picture grid and a section of its own.
6. Install from your clone, restart Claude Code and try it. A pull request then runs
   [the checks](.github/workflows/checks.yml).

The folders follow the open [Agent Skills](https://agentskills.io) format. The
[Claude Code guide to skills](https://code.claude.com/docs/en/skills) explains how they are found and loaded.

## Status

The skills are ready to use. What is missing or not proven yet:

- **Installers.** Tested on Windows 11 with PowerShell 5.1 and Git Bash, and `get.sh` on Fedora Linux. macOS and
  PowerShell 7 were not tested.
- **Other agents.** The installers cover Claude Code only, and no other agent was tested.
- **secure-by-design.** Some rules are only partly verified, and
  [`rules_check.py`](skills/secure-by-design/scripts/rules_check.py) lists what is open. The Hebrew law texts are
  a public copy, not the official one. US states other than California and Illinois, and the national laws of EU
  countries other than Germany, are not covered.
- **ui-craft.** The demo was checked in Chromium at desktop and phone sizes. Firefox, Safari, real phones and
  screen readers were not tested. Some effects use newer CSS, and
  [the motion guide](skills/ui-craft/references/motion.md#browser-support) says what happens without it. The
  audit script matches text, so it cannot judge contrast, layout or taste.
- **infra-as-code.** The starter passes its checks and tests with OpenTofu 1.13.1 and AWS provider 6.75.0. It was
  not applied to a real account, and not run with Terraform. The CI workflow it brings, with the security
  scanner, has not run yet. The audit script reads text, so it does not judge values that come from variables.
- **readme-writer.** The render check uses Mermaid 11.4.1. GitHub runs its own version, so look at the diagrams
  there after a push. Footnotes, math and emoji shortcodes are not reproduced.

## Licence

[MIT](LICENSE). You can use, change and share it, also at work. Keep the licence text with it.
