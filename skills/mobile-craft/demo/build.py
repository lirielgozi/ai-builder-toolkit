#!/usr/bin/env python3
"""Join the parts in src/ into one page, index.html, that opens with a double click.

  python build.py            write index.html
  python build.py --check    exit 1 when index.html is not up to date, write nothing

The ten tab bar looks and the week strip come straight out of examples/web/tab-bar-looks.html and week-strip.html, so
the demo always shows the code that people copy.

Standard library only. The same parts always give the same bytes.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"
WEB = HERE.parent / "examples" / "web"
RECIPES = {"looks": WEB / "tab-bar-looks.html", "week": WEB / "week-strip.html"}
STYLES = ("page.css", "phone.css", "patterns.css", "looks.css", "cleanup.css")
SCRIPTS = ("core.js", "art.js", "parts.js", "garden.js", "feedback.js", "essentials.js", "looks.js", "cleanup.js", "page.js")


def read(name):
    return (SRC / name).read_text(encoding="utf-8").strip() + "\n"


def recipe(name, kind):
    """The part of a recipe between its two marks."""
    path = RECIPES[name]
    text, start, end = path.read_text(encoding="utf-8"), f"/* {name}-{kind}:start */\n", f"/* {name}-{kind}:end */"
    if text.count(start) != 1 or text.count(end) != 1:
        sys.exit(f"{path.name} needs the marks {name}-{kind}:start and {name}-{kind}:end exactly once.")
    return text.split(start)[1].split(end)[0].strip() + "\n"


def build():
    styles = "\n".join([recipe(name, "css") for name in RECIPES] + [read(name) for name in STYLES])
    scripts = "\n".join([recipe(name, "js") for name in RECIPES] + [read(name) for name in SCRIPTS])
    if "</script" in scripts or "</style" in styles:
        sys.exit("A part holds a closing tag that would end the block early.")
    page = read("page.html")
    for mark, text in (("/*{styles}*/", styles), ("/*{scripts}*/", "(() => {\n'use strict';\n" + scripts + "})();\n")):
        if page.count(mark) != 1:
            sys.exit(f"page.html needs {mark} exactly once.")
        page = page.replace(mark, text)
    return page.encode("utf-8")


def main():
    out, page = HERE / "index.html", build()
    if "--check" in sys.argv[1:]:
        if not out.exists() or out.read_bytes().replace(b"\r\n", b"\n") != page:
            sys.exit("index.html is not up to date. Run: python build.py")
        print("index.html is up to date.")
        return
    out.write_bytes(page)
    print(f"Wrote {out.name}, {len(page) // 1024} KB.")


if __name__ == "__main__":
    main()
