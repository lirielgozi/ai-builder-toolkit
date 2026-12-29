<p align="center">
  <img src="docs/images/banner.webp" alt="A blue plastic model kit on a desk in warm afternoon light, with the words AI Builder Toolkit and small tools on the frame" width="100%">
</p>

<h2 align="center">Build it like you have a whole team behind you.</h2>

<p align="center">Skills for Claude Code that you install once and use in every project.</p>

<p align="center">
  <a href="#install"><img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-1546e0"></a>
  <a href="docs/works-with.md"><img alt="Works on Windows and Linux" src="https://img.shields.io/badge/Works%20on-Windows%20%7C%20Linux-0b7285"></a>
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/Licence-MIT-0f7a4d"></a>
  <a href="#add-a-skill"><img alt="Add a skill" src="https://img.shields.io/badge/Your%20idea-add%20a%20skill-ffcf2e"></a>
</p>

You bring the idea. These skills bring what a good team would add: security, design, cloud and a README worth
opening. Each one is a set of instructions that Claude loads when your request matches it, so you just ask.

## A project from start to finish

Say it in your own words. Here is what comes back:

1. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-secure-by-design-dark.webp"><img src="docs/images/icon-secure-by-design-light.webp" alt="Padlock icon" width="22" align="absmiddle"></picture> **[secure-by-design](#secure-by-design)** “New project: a site for a dance studio with a contact form”<br>Your plan starts with the right protection in it, and a test for each rule. Before launch, ask “Is this safe to launch?” and get the real problems, ranked.
2. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-ui-craft-dark.webp"><img src="docs/images/icon-ui-craft-light.webp" alt="Cursor icon" width="22" align="absmiddle"></picture> **[ui-craft](#ui-craft)** “Build the pricing page”<br>A page with a look of its own, down to how the buttons feel.
3. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-mobile-craft-dark.webp"><img src="docs/images/icon-mobile-craft-light.webp" alt="Phone icon" width="22" align="absmiddle"></picture> **[mobile-craft](#mobile-craft)** “Make my app feel native”<br>Phone screens that behave the way a phone should, from the Back gesture to the Undo button.
4. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-infra-as-code-dark.webp"><img src="docs/images/icon-infra-as-code-light.webp" alt="Folder icon" width="22" align="absmiddle"></picture> **[infra-as-code](#infra-as-code)** “Set up the bucket, the queue and a stage environment”<br>Clean code for your whole setup, with tests. Nothing is created until you say yes.
5. <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-readme-writer-dark.webp"><img src="docs/images/icon-readme-writer-light.webp" alt="Page icon" width="22" align="absmiddle"></picture> **[readme-writer](#readme-writer)** “Write a README with screenshots”<br>A front page with real pictures of your app, so people get it at a glance.

Already have a project? Start at any step.

## Install

**Inside [Claude Code](https://code.claude.com/docs/en/overview)**, type these two lines, one at a time:

```text
/plugin marketplace add lirielgozi/ai-builder-toolkit
/plugin install toolkit@ai-builder-toolkit
```

**Or from a terminal.** Pick one way, not both, or every skill is loaded twice.

macOS and Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/lirielgozi/ai-builder-toolkit/main/get.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/lirielgozi/ai-builder-toolkit/main/get.ps1 | iex
```

That is it. Restart Claude Code and ask for what you need in your own words. To call a skill by name, type a slash
and choose it from the list.

<details>
<summary><b>Plugin: one skill, updates</b></summary>

To take only one skill, use its name: `/plugin install ui-craft@ai-builder-toolkit`. If Claude Code asks for
it, run `/reload-plugins`.

To update, run `claude plugin update toolkit@ai-builder-toolkit` in a terminal, or open `/plugin`, go to
Marketplaces and turn on auto-update for this one.
</details>

<details>
<summary><b>Terminal: choose skills, update, uninstall</b></summary>

The script keeps the toolkit in `~/.claude/ai-builder-toolkit` and links the skills into `~/.claude/skills`.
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
curl -fsSL https://raw.githubusercontent.com/lirielgozi/ai-builder-toolkit/main/get.sh | bash -s -- --skill ui-craft
```

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/lirielgozi/ai-builder-toolkit/main/get.ps1))) -Skill ui-craft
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
| `mobile-craft` | Nothing. The Expo recipes list the packages they use |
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
      <a href="#secure-by-design"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-secure-by-design-dark.webp"><img src="docs/images/skill-secure-by-design-light.webp" alt="Launch without the fear of getting hacked. A test of five pages without a login finds that /export opens to anyone. After the fix the test passes." width="100%"></picture></a>
      <br><b><a href="#secure-by-design">secure-by-design</a></b><br>Every rule comes with a test, so you find the holes before someone else does.
    </td>
    <td width="50%" valign="top">
      <a href="#ui-craft"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-ui-craft-dark.webp"><img src="docs/images/skill-ui-craft-light.webp" alt="Design so good, nobody will guess AI built it. Interface parts from the library: a price plan with the middle one raised, a pool season ticket, a switch, tabs and a blue button" width="100%"></picture></a>
      <br><b><a href="#ui-craft">ui-craft</a></b><br>It settles the look first, then builds with ready parts that move, react and feel finished.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="#mobile-craft"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-mobile-craft-dark.webp"><img src="docs/images/skill-mobile-craft-light.webp" alt="Apps that feel right in the hand. A drawn phone with a garden list, one row swiped open to show Done and Delete, and a bar that says Deleted with an Undo button. Beside it a delivery status, a one time code and a switch." width="100%"></picture></a>
      <br><b><a href="#mobile-craft">mobile-craft</a></b><br>It knows the phone's own patterns by name, and builds them with Undo, large text and offline in mind.
    </td>
    <td width="50%" valign="top">
      <a href="#infra-as-code"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-infra-as-code-dark.webp"><img src="docs/images/skill-infra-as-code-light.webp" alt="Cloud infrastructure like a senior DevOps engineer built it. A folder tree with bootstrap, modules, shared, stage and prod beside a plan for stage: 17 to add, 0 to change, 0 to destroy" width="100%"></picture></a>
      <br><b><a href="#infra-as-code">infra-as-code</a></b><br>Your own modules, state in S3, and a plan you read before anything changes.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="#readme-writer"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-readme-writer-dark.webp"><img src="docs/images/skill-readme-writer-light.webp" alt="The README everyone will talk about. Before: a README with a name and one line. After: the same project with a picture of the app, badges and a short table." width="100%"></picture></a>
      <br><b><a href="#readme-writer">readme-writer</a></b><br>Real screenshots, clear diagrams and a page people actually read.
    </td>
    <td width="50%" valign="middle" align="center">
      <b><a href="#add-a-skill">Your skill here</a></b><br>Six steps, and it joins the list.
    </td>
  </tr>
</table>

<sub>Click a picture to see what the skill does for you.</sub>

## secure-by-design

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-secure-by-design-dark.webp"><img src="docs/images/icon-secure-by-design-light.webp" alt="Padlock icon" width="28" align="absmiddle"></picture> **Launch without the fear of getting hacked.**<br>
Every rule comes with a test, so you find the holes before someone else does.

- **What you get:** only the rules that fit your project, for security, reliability, privacy and law. The
  tests can fail, so a pass means something.
- **Use it** when you start a project, add login, payments or uploads, and before you go live.
- **Say** “Is this safe to launch?”

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-secure-by-design-dark.webp"><img src="docs/images/skill-secure-by-design-light.webp" alt="Launch without the fear of getting hacked. A test of five pages without a login finds that /export opens to anyone. After the fix the test passes." width="100%"></picture>

<sub>A real run on a small sample app. Two private pages asked for a login. A third opened to anyone, and the test caught it.</sub>

A login can work and still protect nothing, if the pages behind it open without it. This skill is made to
catch that kind of hole. It puts the rules into your plan, builds with safe defaults and audits what you already
have. An audit only reads, and points to the file and line.

Just a plain website? You get [a short path](skills/secure-by-design/references/site-path.md) of about a page.
Legal rules cover Israel, the EU and UK, Germany and the US, each with its source and the date it was last
checked. You can ask in Hebrew too.

**Not for** testing other people's systems, reviewing a single diff or legal advice.

[Read the skill](skills/secure-by-design/SKILL.md) · [Browse the rules](skills/secure-by-design/references)

## ui-craft

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-ui-craft-dark.webp"><img src="docs/images/icon-ui-craft-light.webp" alt="Cursor icon" width="28" align="absmiddle"></picture> **Design so good, nobody will guess AI built it.**<br>
It settles the look first, then builds with ready parts that move, react and feel finished.

- **What you get:** a look that belongs to your subject, with the spacing, states and motion that make it feel
  cared for.
- **Use it** when you build a website or a web app, or when one feels generic or cheap.
- **Say** “Make this button feel better”

<img src="docs/images/ui-craft-parts.gif" alt="Six interface parts in motion: a like button whose count rolls up, an upload button that turns into a progress bar, tabs with a gliding highlight, an apple flying into a cart, a switch turning on and a deleted message coming back with Undo" width="100%">

<sub>Six parts from the library, recorded on its demo page.</sub>

A page looks generated when nobody made a decision about it. Here the decisions come first, and then more than
90 ready snippets bring them to life. They are plain HTML, CSS and script, with nothing to install, and each one
says when to use it and when not to. Come and play: clone the repository and open
[`skills/ui-craft/demo/index.html`](skills/ui-craft/demo/index.html) in a browser.

<img src="docs/images/ui-craft-bento.webp" alt="A bento grid for a bike shop: a large bicycle tile beside smaller tiles with colours, prices, a date, the weather, opening days and a map" width="100%">

<sub>One snippet, the bento grid. Drag its edge in the demo and watch it go from four columns to one. The bike shop is made up.</sub>

Not sure about a page you already have? [A script](skills/ui-craft/scripts/audit_ui.py) looks for the usual signs
of a generated page in your code. If your project has its own design system, that system wins.

**Not for** phone apps, which have [a skill of their own](#mobile-craft), README files, infographics, charts or slide decks.

[Read the skill](skills/ui-craft/SKILL.md) · [Browse the snippets](skills/ui-craft/references/snippets.md)

## mobile-craft

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-mobile-craft-dark.webp"><img src="docs/images/icon-mobile-craft-light.webp" alt="Phone icon" width="28" align="absmiddle"></picture> **Apps that feel right in the hand.**<br>
It knows the phone's own patterns by name, and builds them with Undo, large text and offline in mind.

- **What you get:** screens that respect the notch, the keyboard and the Back gesture, with the right pattern for
  each moment and a visible button for every hidden gesture.
- **Use it** when you build a phone app, or when yours feels like a website in a box.
- **Say** “The keyboard covers the field”

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-mobile-craft-dark.webp"><img src="docs/images/skill-mobile-craft-light.webp" alt="Apps that feel right in the hand. A drawn phone with a garden list, one row swiped open to show Done and Delete, and a bar that says Deleted with an Undo button. Beside it a delivery status, a one time code and a switch." width="100%"></picture>

<sub>Drawn for this page. The working parts are in the demo.</sub>

Do you know the difference between a HUD, a snackbar and a Live Activity? Now you do not have to. Say what should
happen, and the skill picks the pattern, tells you its real name and builds it. It covers iOS and Android, one app for
both, and Hebrew and other right to left languages.

There are ready recipes for Expo and for web apps you install on a phone. For SwiftUI, Jetpack Compose and Flutter it
names the right part to use, without sample code. If your app has a strong style of its own, there are also ten looks for
the tab bar to choose from. Try it all on a drawn phone: clone the repository and open
[`skills/mobile-craft/demo/index.html`](skills/mobile-craft/demo/index.html) in a browser.

The recipes were tested in a browser, not on real phones yet, so try them on yours.

**Not for** websites, web dashboards, home screen widgets or store listings.

[Read the skill](skills/mobile-craft/SKILL.md) · [Browse the patterns](skills/mobile-craft/references/patterns.md)

## infra-as-code

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-infra-as-code-dark.webp"><img src="docs/images/icon-infra-as-code-light.webp" alt="Folder icon" width="28" align="absmiddle"></picture> **Cloud infrastructure like a senior DevOps engineer built it.**<br>
Your own modules, state in S3, and a plan you read before anything changes.

- **What you get:** your AWS setup as [OpenTofu](https://opentofu.org) or Terraform code, in the same clear
  folders every time, with tests that create nothing.
- **Use it** when you set up a project's cloud, add an environment, read a plan or fix state.
- **Say** “Why does the plan want to replace this?”

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/skill-infra-as-code-dark.webp"><img src="docs/images/skill-infra-as-code-light.webp" alt="Cloud infrastructure like a senior DevOps engineer built it. A folder tree with bootstrap, modules, shared, stage and prod beside a plan for stage: 17 to add, 0 to change, 0 to destroy" width="100%"></picture>

<sub>The starter's folders, and the plan for its storage module. It was planned against a mock of AWS.</sub>

Cloud settings made by hand live in one person's memory. Here they live in code that anyone on the project can
open and follow.

- **You decide what runs.** Claude shows what a plan would delete or replace, and applies exactly that plan
  only after your yes.
- **A way back from mistakes.** One S3 bucket per account and one state per folder, with locking,
  encryption and old versions you can return to.
- **No secrets in state.** The code knows a secret's name and never its value.
- **You see the cost first.** Costly parts are off by default, with the price beside the switch.

You never start from an empty folder. There is
[a starter to copy](skills/infra-as-code/templates/terraform/README.md), and
[a script](skills/infra-as-code/scripts/check_iac.py) that finds gaps, such as state without a lock or an admin
port open to the internet. Already have infrastructure code? Your conventions win.

**Not for** CDK, CloudFormation, Pulumi or Kubernetes files.

[Read the skill](skills/infra-as-code/SKILL.md) · [See the structure and its reasons](skills/infra-as-code/references/structure.md)

## readme-writer

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-readme-writer-dark.webp"><img src="docs/images/icon-readme-writer-light.webp" alt="Page icon" width="28" align="absmiddle"></picture> **The README everyone will talk about.**<br>
Real screenshots, clear diagrams and a page people actually read.

- **What you get:** a page that shows your project at its best and stays true to it. Commands come from the real
  scripts, diagrams from the real code and pictures from the running app.
- **Use it** before you share the repository or someone new joins.
- **Say** “Add screenshots and an architecture diagram to the README”

**Before.** Two lines that nobody remembers. Bin night is a small sample app made for this page:

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-before-dark.webp"><img src="docs/images/readme-before-light.webp" alt="The old README of the sample app: the name bin-night and one line of text" width="100%"></picture>

**After.** The same app, and now you want to try it. This is the first screen the skill's steps produced:

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-after-dark.webp"><img src="docs/images/readme-after-light.webp" alt="The new README of the sample app: a title, one sentence, badges, a screenshot that shows the food and plastic bins going out tonight, and a short table" width="100%"></picture>

It reads the repository before it writes a word. Then it renders the page the way GitHub does, in light and dark,
and fixes what broke. [The render check](skills/readme-writer/scripts/render_check.py) fails on a diagram that does not draw, a
missing image or a broken link inside the repository. What the skill cannot trace to a file, it leaves out or
says is unknown. The page you are reading was made the same way.

**Not for** API reference, changelogs, contributing guides or fixing one typo.

[Read the skill](skills/readme-writer/SKILL.md) · [See the page layout it follows](skills/readme-writer/references/readme-anatomy.md)

## Add a skill

Have a skill of your own that others would love? It takes six steps.

1. Create `skills/<name>/SKILL.md`. Its frontmatter needs `name`, the same as the folder, and `description`,
   which says what the skill does and when to use it. Claude reads the description to decide when to load it.
2. Put longer guidance in `references/` and code in `scripts/` beside it.
3. Run `python scripts/marketplace.py --write`. It puts the skill in the plugin list. Without `--write`, the
   same script fails when the list is out of date.
4. Give it a colour and a picture. [`palette.json`](docs/images/src/palette.json) holds the next free colour, and
   the top of [`build.py`](docs/images/src/build.py) explains the four steps.
5. Add it to this page: a cell in the picture grid, a section of its own and a line in “What the skills need to run”.
6. Install from your clone, restart Claude Code and try it. A pull request then runs
   [the checks](.github/workflows/checks.yml).

The folders follow the open [Agent Skills](https://agentskills.io) format. The
[Claude Code guide to skills](https://code.claude.com/docs/en/skills) explains how they are found and loaded.

**Works well with [Auto Model Router](https://github.com/lirielgozi/auto-model-router).** It sends checks to Haiku and
work to Sonnet, so your subscription goes further.

## Licence

[MIT](LICENSE). You can use, change and share it, also at work. Keep the licence text with it. The banner picture uses a
keyboard model by leeeck, see [the credits](docs/credits.md).
