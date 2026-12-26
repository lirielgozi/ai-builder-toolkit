# Works with

| Part | Works with |
|---|---|
| Installing | Claude Code on Windows 11 and Linux |
| [secure-by-design](../skills/secure-by-design/SKILL.md) | Any project. Legal rules for Israel, the EU and UK, Germany and the US |
| [ui-craft](../skills/ui-craft/SKILL.md) | Any website or web app. The demo page runs in Chrome, Edge and other Chromium browsers |
| [infra-as-code](../skills/infra-as-code/SKILL.md) | AWS with OpenTofu 1.11 or newer. Terraform differs in a few places, and the skill says where |
| [readme-writer](../skills/readme-writer/SKILL.md) | Any GitHub repository, in any language |
| [auto-model-router](../plugins/auto-model-router/README.md) | Claude Code on Windows and Linux, with Python 3 |

## Good to know

- **Legal rules are information, not legal advice.** In the US they cover federal law, California and Illinois, and
  in the EU the shared rules plus Germany. [`rules_check.py`](../skills/secure-by-design/scripts/rules_check.py)
  lists the rules that still need a second look.
- **Read the plan before you apply it.** The infrastructure starter is tested without an AWS account, so your first
  plan is the first look at your real one.
- **The agents are new.** The blocks and switches of auto-model-router are tested. Start with a small task and see
  how it fits the way you work.

Using it on a Mac, in Firefox or in Safari? [Tell us how it went](https://github.com/lirielgozi/ai-engineer-toolkit/issues),
and it joins the list.
