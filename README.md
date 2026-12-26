<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.webp">
    <img src="docs/images/banner-light.webp" alt="A blue plastic model kit on a desk, with the words AI Engineer Toolkit and small tools on the frame" width="100%">
  </picture>
</p>

<h3 align="center">Skills for Claude Code that you install once and use in every project.</h3>

<p align="center">
  For anyone who builds apps and websites with Claude Code and wants them safe to launch, good to look at,
  steady to run and easy for the next person to understand.
</p>

| Skill | What it does | When to use it |
|---|---|---|
| [**secure-by-design**](#secure-by-design) | Adds security, reliability, privacy and legal rules to a project, each with a test | Starting a project, adding login, payments or uploads, and before a launch |
| [**ui-craft**](#ui-craft) | Designs and polishes screens so they do not look AI made | Building a page or an app screen, or when one feels generic or cheap |
| [**infra-as-code**](#infra-as-code) | Writes and checks AWS infrastructure in OpenTofu or Terraform, always in the same structure | Setting up a project's cloud, adding an environment, reading a plan or fixing state |
| [**readme-writer**](#readme-writer) | Writes a README people understand, drawn from the real code | Before other people read or join the repository |

You do not have to call a skill by name. Claude Code loads it when your request matches. To ask for one
directly, type a slash and its name, such as `/ui-craft`.

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#when-each-one-comes-in">When each one comes in</a> ·
  <a href="#options-and-requirements">Options</a> ·
  <a href="#add-a-skill">Add a skill</a> ·
  <a href="#status">Status</a>
</p>

## Install

You need [Claude Code](https://code.claude.com/docs/en/overview) and git. The repository is private for
now, so cloning works only for accounts with access.

**macOS and Linux**

```bash
git clone https://github.com/lirielgozi/ai-engineer-toolkit.git
cd ai-engineer-toolkit
bash install.sh
```

**Windows (PowerShell)**

```powershell
git clone https://github.com/lirielgozi/ai-engineer-toolkit.git
cd ai-engineer-toolkit
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

> [!IMPORTANT]
> Restart Claude Code afterwards. Skills load when it starts, so an open session does not see new ones.

This links every skill in this repository into `~/.claude/skills`, where every project can use them. Keep the cloned
folder, because the links point to it. `git pull` updates the skills.

## When each one comes in

| Moment | What you might say | Skill |
|---|---|---|
| **You have an idea** | "New project: a site for a dance studio with a contact form" | `secure-by-design` writes the rules into the spec |
| **You build a risky part** | "Add file uploads" | `secure-by-design` starts from safe defaults and writes the test with the feature |
| **You build a screen** | "Build the pricing page" | `ui-craft` settles a direction, then builds it |
| **It works but feels cheap** | "Make this button feel better" | `ui-craft` changes that button and leaves the rest alone |
| **It needs a place to run** | "Set up the bucket, the queue and a stage environment" | `infra-as-code` writes the modules and stops before anything is applied |
| **You are about to launch** | "Is this safe to launch?" | `secure-by-design` audits it and ranks the real problems |
| **Someone else will read it** | "Add screenshots and an architecture diagram to the README" | `readme-writer` runs the app, takes the pictures and draws the diagram from the code |

## secure-by-design

A login can work and still protect nothing, if the pages behind it also open without it. So every rule in
this skill has a test that can fail, next to its reason, its source and the date the source was last checked.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/secure-by-design-rule-dark.webp">
  <img src="docs/images/secure-by-design-rule-light.webp" alt="Terminal output of rule AC-03, A test walks every route without a session, with its requirement, reason, test, source, check date and status" width="100%">
</picture>

<sub>One of the 138 rules, as the skill's own script prints it. Colours added for reading.</sub>

It works in four modes, and picks one from what you ask:

- **Spec.** Asks a few questions, then adds only the rules that apply, a test for each, and a list of what
  does not apply and why. It opens in plain words: what could happen, what you must decide, what it costs.
- **Build.** Safe defaults, and the test in the same change as the feature.
- **Audit.** What protects the project, what has a hole and what could not be checked, with the file and
  line. It is read only and does not touch a live system without your yes.
- **Learn.** Checks a claim from a video or an article against a primary source. A rule change arrives as
  a pull request for you to decide on.

A plain website, such as a portfolio with a contact form, gets
[a short path](skills/secure-by-design/references/site-path.md): about a page of spec and
[a launch checklist](skills/secure-by-design/references/site-launch-checklist.md).

Of the 138 rules, 86 cover security, reliability and websites. The other 52 cover privacy and law, with
separate files for Israel, the EU and UK, Germany and the US. It also understands requests in Hebrew.

**Not for** testing other people's systems, reviewing a single diff or legal advice. Rules that need a
lawyer say so.

[Read the skill](skills/secure-by-design/SKILL.md) · [Browse the rules](skills/secure-by-design/references)

## ui-craft

A page looks generated when nobody made a decision about it. This skill makes the decisions first: the
type, the colour, one picture and a layout that belong to this subject. Then it works on spacing,
states and motion.

<img src="docs/images/ui-craft-parts.gif" alt="Six interface parts in motion: a like button whose count rolls up, an upload button that turns into a progress bar, tabs with a gliding highlight, an apple flying into a cart, a switch turning on and a deleted message coming back with Undo" width="100%">

<sub>Six parts from the library, recorded on its demo page and placed side by side.</sub>

The library has more than 50 snippets in plain HTML, CSS and script, with nothing to install: buttons,
menus, dialogs, page effects, sets of small loops, and right and wrong pairs for details such as shadows
and corners. Each file says when to use it and when not to. To try them all, open
[`skills/ui-craft/demo/index.html`](skills/ui-craft/demo/index.html) in a browser after cloning.

<table>
  <tr>
    <td width="50%"><img src="docs/images/ui-craft-bento.webp" alt="A bento grid for a bike shop: a large bicycle tile beside smaller tiles with colours, prices, a date, the weather, opening days and a map" width="100%"></td>
    <td width="50%"><img src="docs/images/ui-craft-trial-page.webp" alt="A landing page for Rentline: a large headline beside a doorbell panel where two tenants' lights show late rent" width="100%"></td>
  </tr>
  <tr>
    <td><b>One snippet, the bento grid.</b> In the demo you drag its edge and it goes from four columns to one. The bike shop is made up.</td>
    <td><b>A page made in a trial.</b> Rentline is a made up product and its tenants are samples. Its one picture is a doorbell panel, because the page is for landlords.</td>
  </tr>
</table>

It also brings a list of the usual signs of a generated page with what to do instead, and
[a script](skills/ui-craft/scripts/audit_ui.py) that looks for some of them in your code. If your project
has its own design system, that system wins.

**Not for** README files, infographics, charts or slide decks.

[Read the skill](skills/ui-craft/SKILL.md) · [Browse the snippets](skills/ui-craft/references/snippets.md) ·
[Credits for the ideas](skills/ui-craft/references/sources.md)

## infra-as-code

Cloud settings made by hand live in one person's memory. This skill writes them down as
[OpenTofu](https://opentofu.org) code, in one structure that looks the same in every project. Terraform works
too, and the skill says where the two differ.

```text
terraform/
  bootstrap/          the S3 bucket that holds all state, once per account
  shared/account/     budget alert, and trust between GitHub Actions and AWS
  stage/  prod/       one folder per environment, each with its own state
  modules/            our own modules, no code from a registry
```

- **State that survives mistakes.** One bucket per account, one state per folder, with locking, encryption
  and old versions to go back to.
- **No secrets in state.** The code knows a secret's name and never its value.
- **No surprise on the bill.** Costly parts are off by default, with the price beside the switch.
- **You decide what runs.** Claude shows what a plan would delete or replace, and applies exactly that plan
  only after your yes.

It brings [a starter to copy](skills/infra-as-code/templates/terraform/README.md) with tests that create
nothing, and [a script](skills/infra-as-code/scripts/check_iac.py) that looks for gaps in a repository, such as
state without a lock, an admin port open to the internet or a saved plan in git. In a repository that already
has infrastructure code, your conventions win.

**Not for** CDK, CloudFormation, Pulumi or Kubernetes files.

[Read the skill](skills/infra-as-code/SKILL.md) · [See the structure and its reasons](skills/infra-as-code/references/structure.md)

## readme-writer

It reads the repository before it writes a word. Commands come from the real scripts, diagrams from the
real code and pictures from the running app. Then it renders the page the way GitHub does, in light and
dark, and fixes what broke. It wrote this page too.

<table>
  <tr>
    <td colspan="2"><img src="docs/images/before-stub-readme.webp" alt="The old README: the heading dev-skills and one line of text" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><b>Before.</b> The two lines this repository started with, when it was called dev-skills.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/after-first-screen-light.webp" alt="The first README the skill wrote for this repository, in light mode: heading, badges, a workflow diagram and a skills table" width="100%"></td>
    <td width="50%"><img src="docs/images/after-first-screen-dark.webp" alt="The same page in dark mode" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><b>After.</b> The first version the skill wrote, when the repository held one skill, in GitHub's light and dark themes.</td>
  </tr>
</table>

[The render check](skills/readme-writer/scripts/render_check.py) fails on a diagram that does not draw or
is too small to read, a missing image, and a broken link inside the repository. What the skill cannot
trace to a file, it leaves out or says is unknown.

**Not for** API reference, changelogs, contributing guides or fixing one typo.

[Read the skill](skills/readme-writer/SKILL.md) · [See the page layout it follows](skills/readme-writer/references/readme-anatomy.md)

## Options and requirements

| Option | Effect |
|---|---|
| `--copy` or `-Copy` | Copies the skills, so later edits and pulls do not reach them |
| `--project` or `-Project` | Installs into `.claude/skills` of the folder you run it from |
| `--force` or `-Force` | Replaces a real folder that has a skill's name, after moving it to `<name>.bak-<timestamp>` |

The first form is for `install.sh`, the second for `install.ps1`. Running the installer again is safe. It touches only entries named like a skill in this repository, and
without the force option it skips a real folder and tells you. `-ExecutionPolicy Bypass` applies to that
one run. On Windows use `install.ps1`, because `install.sh` in Git Bash usually makes copies and not links.

The skills are mostly Markdown. Only their scripts and tools need something more, and Claude runs those for you:

| Skill | It needs |
|---|---|
| `secure-by-design`, `ui-craft` | Python 3.9 or later |
| `infra-as-code` | OpenTofu or Terraform 1.11 or later, and Python 3.9 or later. AWS credentials only for a real plan or apply |
| `readme-writer` | Python 3.9 or later, Playwright with Chromium (about 150 MB), Pillow, and network access to two CDNs for the render check |

<details>
<summary><b>Install the readme-writer packages yourself</b></summary>

```bash
python -m pip install playwright pillow
python -m playwright install chromium
```

Use `python3` where `python` is not Python 3. A virtual environment outside the repository you are
documenting keeps things tidy.
</details>

## Add a skill

1. Create `skills/<name>/SKILL.md`. Its frontmatter needs `name`, the same as the folder, and
   `description`, which says what the skill does and when to use it. Claude reads the description to
   decide when to load the skill.
2. Put longer guidance in `references/` and code in `scripts/` beside it.
3. Run the installer again and restart Claude Code.
4. Add one row for it to the table at the top of this page. The banner names no skill, so it stays as it is.

The folders follow the open [Agent Skills](https://agentskills.io) format. The
[Claude Code guide to skills](https://code.claude.com/docs/en/skills) explains how they are found and loaded.

## Status

The skills are ready to use. What is missing or not proven yet:

- **No licence.** None has been chosen, so there is no permission yet to reuse or redistribute this work.
- **Installers.** Both were run on Windows 11 for this page. macOS and Linux were not tested.
- **Other agents.** The installers cover Claude Code only, and no other agent was tested.
- **secure-by-design.** Seven rules are only partly verified, and `rules_check.py` lists what is open.
  The Hebrew law texts are a public copy, not the official one. US states other than California and
  Illinois, and the national laws of EU countries other than Germany, are not covered.
- **ui-craft.** The demo was checked in Chromium at desktop and phone sizes. Firefox, Safari, real phones
  and screen readers were not tested. Some effects use newer CSS, and
  [the motion guide](skills/ui-craft/references/motion.md#browser-support) says what happens without it.
  The audit script matches text, so it cannot judge contrast, layout or taste.
- **infra-as-code.** The starter passes its checks and tests with OpenTofu 1.13.1 and AWS provider 6.75.0. It was
  not applied to a real account, and not run with Terraform. Its CI workflow, with the security scanner, has not
  run yet. The audit script reads text, so it does not judge values that come from variables.
- **readme-writer.** The render check uses Mermaid 11.4.1. GitHub runs its own version, so look at the
  diagrams there after a push. Footnotes, math and emoji shortcodes are not reproduced.
