# What was tested, and what was not

The skills are ready to use. This page says what was checked and where the limits are.

- **Installers.** Tested on Windows 11 with PowerShell 5.1 and Git Bash, and `get.sh` on Fedora Linux. macOS and
  PowerShell 7 were not tested.
- **Other agents.** The installers cover Claude Code only, and no other agent was tested.
- **secure-by-design.** Some rules are only partly verified, and
  [`rules_check.py`](../skills/secure-by-design/scripts/rules_check.py) lists what is open. The Hebrew law texts are
  a public copy, not the official one. US states other than California and Illinois, and the national laws of EU
  countries other than Germany, are not covered.
- **ui-craft.** The demo was checked in Chromium at desktop and phone sizes. Firefox, Safari, real phones and
  screen readers were not tested. Some effects use newer CSS, and
  [the motion guide](../skills/ui-craft/references/motion.md#browser-support) says what happens without it. The
  audit script matches text, so it cannot judge contrast, layout or taste.
- **infra-as-code.** The starter passes its checks and tests with OpenTofu 1.13.1 and AWS provider 6.75.0. It was
  not applied to a real account, and not run with Terraform. The CI workflow it brings, with the security
  scanner, has not run yet. The audit script reads text, so it does not judge values that come from variables.
- **readme-writer.** The render check uses Mermaid 11.4.1. GitHub runs its own version, so look at the diagrams
  there after a push. Footnotes, math and emoji shortcodes are not reproduced.
