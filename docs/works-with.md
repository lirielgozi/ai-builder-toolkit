# Works with

| Part | Works with |
|---|---|
| Installing | Claude Code on Windows 11 and Linux |
| [secure-by-design](../skills/secure-by-design/SKILL.md) | Any project. Legal rules for Israel, the EU and UK, Germany and the US |
| [ui-craft](../skills/ui-craft/SKILL.md) | Any website or web app. The demo page runs in Chrome, Edge and other Chromium browsers |
| [infra-as-code](../skills/infra-as-code/SKILL.md) | AWS with OpenTofu 1.11 or newer. Terraform differs in a few places, and the skill says where |
| [readme-writer](../skills/readme-writer/SKILL.md) | Any GitHub repository, in any language |
| [argus and atlas](argus-and-atlas.md) | Claude Code on Windows and Linux. Their hooks need Python 3.9 or newer |

## Good to know

- **Legal rules are information, not legal advice.** In the US they cover federal law, California and Illinois, and
  in the EU the shared rules plus Germany. [`rules_check.py`](../skills/secure-by-design/scripts/rules_check.py)
  lists the rules that still need a second look.
- **Read the plan before you apply it.** The infrastructure starter is tested without an AWS account, so your first
  plan is the first look at your real one.
- **What the agents save depends on your work.** A tiny question is cheaper in the main conversation. The rest of their
  limits are in [how they work](argus-and-atlas.md#limits).
- **The terminal scripts bring the agents without the hooks.** The rules at session start, the safety guard and strict
  mode come only with the plugin.

Using it on a Mac, in Firefox or in Safari? [Tell us how it went](https://github.com/lirielgozi/ai-engineer-toolkit/issues),
and it joins the list.
