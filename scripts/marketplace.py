#!/usr/bin/env python3
"""Keep .claude-plugin/marketplace.json in step with the skills and agents folders.

  python scripts/marketplace.py           check, and fail when it is out of date
  python scripts/marketplace.py --write   write it again

The file lists the toolkit plugin, which is this whole folder with every skill,
both agents and the hooks, and then one plugin for each skill. A single skill's
source is its own folder, so it never brings the agents or the hooks. The name
and the short description come from each skill's SKILL.md, so adding a skill
needs one run with --write and no editing. Needs Python 3.9 or later.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / ".claude-plugin" / "marketplace.json"
REPO = "https://github.com/lirielgozi/ai-engineer-toolkit"
LONGEST = 200


def field(text, key, path):
    """One single-line value from the frontmatter."""
    parts = text.split("---", 2)
    found = re.search(rf"^{key}:[ \t]*(\S.*)$", parts[1], re.M) if len(parts) == 3 else None
    if not found:
        sys.exit(f"{path}: the frontmatter needs a one-line {key}")
    value = found.group(1).strip()
    if value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]
    return value


def shorten(text):
    """The first sentence, or its part before the colon when it is long."""
    first = re.split(r"(?<=[.!?])\s", text, maxsplit=1)[0]
    if len(first) > LONGEST:
        first = first.split(": ", 1)[0]
    if len(first) > LONGEST:
        first = first[:LONGEST].rsplit(" ", 1)[0]
    return first.rstrip(" .,:") + "."


def entry(name, source, description):
    # No version field on purpose: Claude Code then uses the commit, so every
    # change that is merged reaches people when they update.
    return {
        "name": name,
        "source": source,
        "description": description,
        "author": {"name": "lirielgozi"},
        "homepage": REPO,
        "license": "MIT",
    }


def toolkit_entry(names):
    """The plugin in the root folder: every skill, both agents and the hooks."""
    path = ROOT / ".claude-plugin" / "plugin.json"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    if manifest.get("name") != "toolkit":
        sys.exit(f"{path}: the name must be toolkit")
    agents = ", ".join(p.stem for p in sorted(ROOT.glob("agents/*.md")))
    return entry("toolkit", "./", f"Everything in one install. Skills: {names}. Agents: {agents}.")


def build():
    single = []
    for path in sorted(ROOT.glob("skills/*/SKILL.md")):
        text = path.read_text(encoding="utf-8")
        folder = path.parent.name
        if field(text, "name", path) != folder:
            sys.exit(f"{path}: the name must be the same as the folder, {folder}")
        single.append(entry(folder, f"./skills/{folder}", shorten(field(text, "description", path))))
    if not single:
        sys.exit("no skills found")
    names = ", ".join(e["name"] for e in single)
    return {
        "name": "ai-engineer-toolkit",
        "description": "Skills and agents for people who build apps and websites with Claude Code",
        "owner": {"name": "lirielgozi"},
        "plugins": [toolkit_entry(names)] + single,
    }


def main():
    wanted = json.dumps(build(), indent=2, ensure_ascii=False) + "\n"
    if sys.argv[1:] == ["--write"]:
        TARGET.parent.mkdir(exist_ok=True)
        TARGET.write_text(wanted, encoding="utf-8", newline="\n")
        print(f"wrote {TARGET.relative_to(ROOT)}")
    elif sys.argv[1:]:
        sys.exit(__doc__)
    elif not TARGET.exists() or TARGET.read_text(encoding="utf-8") != wanted:
        sys.exit("marketplace.json is out of date. Run: python scripts/marketplace.py --write")
    else:
        print("marketplace.json is up to date")


if __name__ == "__main__":
    main()
