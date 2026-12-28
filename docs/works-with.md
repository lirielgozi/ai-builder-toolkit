# Works with

| Part | Works with |
|---|---|
| Installing | Claude Code on Windows 11 and Linux |
| [secure-by-design](../skills/secure-by-design/SKILL.md) | Any project. Legal rules for Israel, the EU and UK, Germany and the US |
| [ui-craft](../skills/ui-craft/SKILL.md) | Any website or web app in a browser. The demo page runs in Chrome, Edge and other Chromium browsers |
| [mobile-craft](../skills/mobile-craft/SKILL.md) | Phone apps. Recipes for Expo SDK 58 and for installed web apps, tested in Chromium and not yet on real phones. Component names only for SwiftUI, Jetpack Compose and Flutter |
| [infra-as-code](../skills/infra-as-code/SKILL.md) | AWS with OpenTofu 1.11 or newer. Terraform differs in a few places, and the skill says where |
| [readme-writer](../skills/readme-writer/SKILL.md) | Any GitHub repository, in any language |

## Good to know

- **Legal rules are information, not legal advice.** In the US they cover federal law, California and Illinois, and
  in the EU the shared rules plus Germany. [`rules_check.py`](../skills/secure-by-design/scripts/rules_check.py)
  lists the rules that still need a second look.
- **Read the plan before you apply it.** The infrastructure starter is tested without an AWS account, so your first
  plan is the first look at your real one.

Using it on a Mac, in Firefox or in Safari? [Tell us how it went](https://github.com/lirielgozi/ai-builder-toolkit/issues),
and it joins the list.
