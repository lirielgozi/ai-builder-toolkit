#!/usr/bin/env python3
"""Point at the places in a front end that are worth a second look.

    python audit_ui.py src/ public/index.html
    python audit_ui.py src/ --json
    python audit_ui.py src/ --strict          # exit 1 when anything is found

Reads html, css, scss, less, jsx, tsx, vue, svelte and astro files. It matches text
patterns and does not run the page, so every finding is a prompt to look and not a
verdict. It cannot see layout, contrast or taste. Look at real screenshots for those.

Silence a finding you have checked with a comment on the same line or the line above:
    /* ui-craft-ignore */                      any rule
    /* ui-craft-ignore: transition-all */      one rule, or several with commas
    <!-- ui-craft-ignore-file: emoji-icon -->  the whole file (no name means every rule)
A layout transition is also accepted when a comment on that line or in the four lines above
it says "layout" or "animated", because explaining the choice is what the rule asks for.

Standard library only. Python 3.9 or later. Exit codes: 0 done, 1 findings with
--strict, 2 a path that does not exist or no files to read.
"""
from __future__ import annotations

import argparse
import colorsys
import json
import os
import re
import sys
from bisect import bisect_right
from pathlib import Path

EXTENSIONS = {".html", ".htm", ".css", ".scss", ".less", ".jsx", ".tsx", ".vue", ".svelte", ".astro"}
SKIP_DIRS = {
    "node_modules", "dist", "build", "out", "vendor", "coverage", "bower_components", "__pycache__",
}
MARKUP = {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro"}
SCRIPTED = {".jsx", ".tsx"}
ORDER = {"high": 0, "medium": 1, "low": 2}

# rule: (severity, what, why)
RULES = {
    "transition-all": ("medium", "transition covers every property",
        "Properties you did not mean to move will animate too, layout included. Name the ones that should."),
    "viewport-100vh": ("medium", "full height set with 100vh",
        "On phones 100vh is taller than the visible area while the address bar shows. Consider 100svh for a hero, 100dvh for an app shell."),
    "focus-removed": ("high", "outline removed and no focus-visible style found",
        "Keyboard users may lose track of where they are. Check that a visible focus style replaces it."),
    "reduced-motion": ("medium", "movement with no prefers-reduced-motion rule found",
        "Some people feel ill from motion and ask the system for less. Check that this is handled, here or globally."),
    "purple-gradient": ("low", "purple to blue or pink gradient",
        "This is the look people most often read as generated. Keep it only if the subject calls for it."),
    "layout-transition": ("low", "a layout property is animated",
        "Each frame may re-run layout. Prefer transform, opacity or clip-path, or say in a comment why layout is needed."),
    "missing-title": ("high", "no title in the page head",
        "Tabs, bookmarks and search results have nothing to show."),
    "missing-description": ("medium", "no meta description",
        "Search engines and link previews have to guess what the page is about."),
    "missing-og-image": ("low", "no og:image",
        "A shared link shows an empty or random picture."),
    "missing-lang": ("high", "no lang on the html element",
        "Screen readers may read the page with the wrong voice, and translation has to guess."),
    "missing-viewport": ("high", "no viewport meta tag",
        "Phones lay the page out at desktop width and shrink it."),
    "zoom-blocked": ("high", "the viewport tag limits zoom",
        "People with low vision need to zoom. Remove user-scalable=no and maximum-scale."),
    "img-alt": ("high", "image with no alt attribute",
        "Screen readers may read the file name. Describe the picture, or use alt=\"\" if it is decoration."),
    "emoji-icon": ("medium", "emoji that seems to be used as an icon",
        "Emoji look different on every system and ignore your colours. Consider one icon set with one stroke width."),
    "lorem-ipsum": ("medium", "placeholder text",
        "Real words change the layout. Write the copy before judging the design."),
    "slogan-pair": ("low", "headline made of short paired sentences",
        "This rhythm reads as a slogan and could sell anything. Consider one sentence that says what it does."),
    "default-title": ("high", "title or description left over from a starter template",
        "This is what appears in the tab, in search and in shared links."),
    "tiny-text": ("medium", "font size below 12px",
        "Hard to read for many people, and worse in a thin weight. Check that it can be larger."),
}

LAYOUT_PROPS = {
    "width", "height", "min-width", "min-height", "max-width", "max-height", "top", "right", "bottom",
    "left", "inset", "inset-inline", "inset-block", "margin", "margin-top", "margin-right",
    "margin-bottom", "margin-left", "padding", "padding-top", "padding-right", "padding-bottom",
    "padding-left", "font-size", "line-height", "border-width", "flex-basis", "grid-template-rows",
    "grid-template-columns", "gap",
}

RE_IGNORE = re.compile(r"ui-craft-ignore(-file)?\b(?:\s*:\s*([a-z0-9][a-z0-9-]*(?:\s*,\s*[a-z0-9][a-z0-9-]*)*))?")
RE_TRANSITION = re.compile(r"(?<![\w-])transition(?:-property|Property)?\s*:\s*([^;{}]+)")
RE_KEYFRAMES = re.compile(r"@(?:-webkit-)?keyframes\s+[\w-]+\s*\{")
RE_HEIGHT = re.compile(r"(?<![\w-])(?:min-height|height|minHeight|block-size|min-block-size)\s*:\s*['\"]?100vh\b")
RE_CLASS = re.compile(r"\bclass(?:Name)?\s*=\s*(?:\{\s*)?([\"'`])(.*?)\1", re.S)
RE_OUTLINE = re.compile(r"(?<![\w-])outline(?:-style|Style)?\s*:\s*['\"]?(?:none|0(?:px)?)(?![\w.])")
RE_ANIMATION = re.compile(r"(?<![\w-])animation(?:-name)?\s*:\s*(?!\s*(?:none|unset|initial|inherit)\b)[^;{}\n]+")
RE_MOVING = re.compile(r"(?<![\w-])transition(?:-property)?\s*:[^;{}]*(?<![\w-])(?:transform|translate|scale|rotate|all)(?![\w-])")
RE_REDUCED = re.compile(r"prefers-reduced-motion|useReducedMotion|\breducedMotion\b|\bmotion-(?:reduce|safe):")
RE_REDUCED_GLOBAL = re.compile(r"prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[^{}]*\*[^{}]*\{", re.S)
RE_GRADIENT = re.compile(r"(?:linear|radial|conic)-gradient\(")
RE_TW_FROM = re.compile(r"\bfrom-(purple|violet|indigo|fuchsia|blue|sky|cyan|pink)-\d{2,3}")
RE_TW_REST = re.compile(r"\b(?:via|to)-(purple|violet|indigo|fuchsia|blue|sky|cyan|pink)-\d{2,3}")
RE_FONT_PX = re.compile(r"(?<![\w-])(?:font-size|fontSize)\s*:\s*['\"]?(\d*\.?\d+)(px|rem)\b")
RE_FONT_NUM = re.compile(r"\bfontSize\s*:\s*\{?\s*(\d+(?:\.\d+)?)\s*[,}\n]")
RE_TW_TEXT = re.compile(r"\btext-\[(\d*\.?\d+)(px|rem)\]")
RE_LOREM = re.compile(r"\blorem\s+ipsum\b", re.I)
DEFAULT_TITLES = (r"(?:React App|Create Next App|Vite App|Vite \+ [\w+ ]+|Document|Untitled(?: Document)?|"
                  r"Svelte app|SvelteKit app|Welcome to SvelteKit|Nuxt App|Welcome to Nuxt!?|Astro(?: Basics)?|"
                  r"My App|Welcome to Remix|New Remix App|Home Page|Page Title)")
RE_DEFAULT_TITLE = re.compile(r"<title[^>]*>\s*" + DEFAULT_TITLES + r"\s*</title>", re.I)
RE_DEFAULT_META = re.compile(r"title\s*:\s*['\"](?:Create Next App|React App|Vite App)['\"]"
                             r"|Generated by create next app|Web site created using create-react-app", re.I)

# Pictographs, plus the older symbols that systems draw in colour. Plain arrows, check marks and
# stars are left out because they are ordinary text characters.
EMOJI = "(?:[\U0001F300-\U0001F64F\U0001F680-\U0001F6FF\U0001F900-\U0001FAFF\u2728\u26A1\u2B50\u2705\u274C]|[\u2600-\u27BF]\uFE0F)"
EMOJI_RUN = EMOJI + "(?:[\uFE0F\u200D\U0001F3FB-\U0001F3FF]|" + EMOJI + ")*"
RE_EMOJI_ALONE = re.compile(r">\s*(" + EMOJI_RUN + r")\s*</")
RE_EMOJI_LEAD = re.compile(r"<(?:button|a|h[1-6]|li|dt|th|summary|label)\b[^<>]*>\s*(" + EMOJI_RUN + ")")
RE_EMOJI_PROP = re.compile(r"\bicon\s*[:=]\s*\{?\s*['\"`](" + EMOJI_RUN + ")")


def blank(match: re.Match) -> str:
    """Replace a match with spaces, keeping newlines so offsets stay true."""
    return re.sub(r"[^\n]", " ", match.group(0))


def strip_comments(text: str, ext: str) -> str:
    if ext in MARKUP:
        text = re.sub(r"<!--.*?-->", blank, text, flags=re.S)
    text = re.sub(r"(?<![\w\"'*])/\*.*?\*/", blank, text, flags=re.S)
    if ext in SCRIPTED | {".scss", ".less"}:
        text = re.sub(r"(?m)(?:^|(?<=[\s;{},]))//[^\n]*", blank, text)
    return text


def matching_brace(text: str, opening: int, pair: str = "{}") -> int:
    """Index just after the bracket that closes the one at `opening`."""
    depth = 0
    for i in range(opening, len(text)):
        if text[i] == pair[0]:
            depth += 1
        elif text[i] == pair[1]:
            depth -= 1
            if depth == 0:
                return i + 1
    return len(text)


def tag_end(text: str, start: int) -> int:
    """End of a tag, allowing > inside quotes and inside JSX braces."""
    quote, depth = "", 0
    for i in range(start, len(text)):
        c = text[i]
        if quote:
            if c == quote:
                quote = ""
        elif c in "\"'`":
            quote = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
        elif c == ">" and depth <= 0:
            return i + 1
    return len(text)


def split_top(value: str) -> list[str]:
    """Split on commas that are not inside parentheses."""
    parts, depth, current = [], 0, ""
    for c in value:
        depth += (c == "(") - (c == ")")
        if c == "," and depth == 0:
            parts.append(current)
            current = ""
        else:
            current += c
    return parts + [current]


def colour_family(token: str) -> str | None:
    """'purple', 'blue' or 'pink' for a clearly coloured value, otherwise None."""
    token = token.lower()
    named = {"purple": "purple", "violet": "pink", "blueviolet": "purple", "rebeccapurple": "purple",
             "indigo": "purple", "blue": "blue", "royalblue": "blue", "dodgerblue": "blue",
             "hotpink": "pink", "deeppink": "pink", "magenta": "pink", "fuchsia": "pink"}
    if token in named:
        return named[token]
    if token.startswith("oklch"):
        nums = re.findall(r"-?\d*\.?\d+%?", token[5:])
        if len(nums) < 3 or nums[1].endswith("%"):
            return None
        chroma, hue = float(nums[1]), float(nums[2].rstrip("%")) % 360
        if chroma < 0.08:
            return None
        return "blue" if 235 <= hue < 280 else "purple" if 280 <= hue < 318 else "pink" if 318 <= hue < 360 else None
    if token.startswith("#"):
        h = token[1:]
        if len(h) in (3, 4):
            h = "".join(c * 2 for c in h)
        if len(h) not in (6, 8):
            return None
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        hue, light, sat = colorsys.rgb_to_hls(r, g, b)
        hue *= 360
    elif token.startswith("rgb"):
        nums = re.findall(r"\d*\.?\d+", token)
        if len(nums) < 3:
            return None
        hue, light, sat = colorsys.rgb_to_hls(*(min(float(n), 255) / 255 for n in nums[:3]))
        hue *= 360
    else:
        nums = re.findall(r"-?\d*\.?\d+", token)
        if len(nums) < 3:
            return None
        hue, sat, light = float(nums[0]) % 360, float(nums[1]) / 100, float(nums[2]) / 100
    if sat < 0.35 or not 0.2 < light < 0.88:
        return None
    return "blue" if 200 <= hue < 250 else "purple" if 250 <= hue < 295 else "pink" if 295 <= hue < 345 else None


RE_COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b|(?:oklch|rgba?|hsla?)\([^()]*\)|\b(?:purple|violet|blueviolet|rebeccapurple|"
                       r"indigo|blue|royalblue|dodgerblue|hotpink|deeppink|magenta|fuchsia)\b", re.I)


class File:
    def __init__(self, path: Path, shown: str):
        self.path, self.shown, self.ext = path, shown, path.suffix.lower()
        self.raw = path.read_text(encoding="utf-8", errors="replace")
        self.text = strip_comments(self.raw, self.ext)
        self.lines = self.raw.splitlines()
        self.starts = [0] + [m.end() for m in re.finditer("\n", self.raw)]
        self.findings: list[dict] = []
        self.seen: set[tuple[str, int]] = set()
        self.ignored: dict[int, set[str]] = {}
        self.ignored_file: set[str] = set()
        for number, line in enumerate(self.lines, 1):
            for m in RE_IGNORE.finditer(line):
                names = {n.strip() for n in m.group(2).split(",")} if m.group(2) else {"*"}
                if m.group(1):
                    self.ignored_file |= names
                else:
                    self.ignored.setdefault(number, set()).update(names)

    def line_of(self, offset: int) -> int:
        return bisect_right(self.starts, offset)

    def add(self, rule: str, offset: int) -> None:
        line = self.line_of(offset)
        names = self.ignored_file | self.ignored.get(line, set()) | self.ignored.get(line - 1, set())
        if "*" in names or rule in names or (rule, line) in self.seen:
            return
        self.seen.add((rule, line))
        severity, what, why = RULES[rule]
        code = self.lines[line - 1].strip() if line <= len(self.lines) else ""
        self.findings.append({"path": self.shown, "line": line, "severity": severity, "rule": rule,
                              "what": what, "why": why, "code": code[:120]})

    def layout_explained(self, offset: int) -> bool:
        line = self.line_of(offset)
        near = "\n".join(self.lines[max(0, line - 5):line + 1])
        return any(re.search(r"\blayout\b|\banimated?\b", c, re.I) for c in re.findall(r"/\*.*?(?:\*/|$)|//[^\n]*", near, re.S))


def classes(f: File):
    """Yield (text, offset) for class strings in markup, and @apply lines in styles."""
    if f.ext in MARKUP:
        for m in RE_CLASS.finditer(f.text):
            yield m.group(2), m.start(2)
    for m in re.finditer(r"@apply\s+([^;}]+)", f.text):
        yield m.group(1), m.start(1)


def check_styles(f: File, shared: dict) -> None:
    text = f.text
    for m in RE_TRANSITION.finditer(text):
        value = m.group(1).split("\n\n")[0]
        for part in split_top(value.replace("'", " ").replace('"', " ").replace("`", " ")):
            names = re.findall(r"[a-z][a-z-]*", re.sub(r"\([^()]*(?:\([^()]*\)[^()]*)*\)", " ", part))
            if "all" in names:
                f.add("transition-all", m.start())
            if LAYOUT_PROPS & set(names) and not f.layout_explained(m.start()):
                f.add("layout-transition", m.start())
    for m in RE_KEYFRAMES.finditer(text):
        block = text[m.end():matching_brace(text, m.end() - 1)]
        props = set(re.findall(r"(?:^|[{;\s])([a-z-]+)\s*:", block))
        if props & LAYOUT_PROPS and not f.layout_explained(m.start()):
            f.add("layout-transition", m.start())

    for m in RE_HEIGHT.finditer(text):
        rest = text[m.end():]
        if not re.match(r"[^{}]*?height\s*:\s*100[sd]vh", rest):
            f.add("viewport-100vh", m.start())

    has_focus = shared["focus"] or ":focus-visible" in text
    if not has_focus:
        for m in RE_OUTLINE.finditer(text):
            # A rule that draws its own ring or border on focus has replaced the outline.
            start = max(text.rfind("}", 0, m.start()), text.rfind("{", 0, text.rfind("{", 0, m.start()))) + 1
            end = text.find("}", m.end())
            rule = text[start:end if end > 0 else len(text)]
            replaced = ":focus" in rule and re.search(r"box-shadow|border(?:-color)?\s*:|background", rule)
            if not replaced and "tabindex=\"-1\"" not in rule:
                f.add("focus-removed", m.start())

    if not shared["reduced"] and not RE_REDUCED.search(text):
        m = RE_ANIMATION.search(text) or RE_MOVING.search(text)
        if m:
            f.add("reduced-motion", m.start())

    for m in RE_GRADIENT.finditer(text):
        body = text[m.end():matching_brace(text, m.end() - 1, "()")]
        families = {colour_family(c) for c in RE_COLOUR.findall(body)}
        if "purple" in families and families & {"blue", "pink"}:
            f.add("purple-gradient", m.start())

    prints = [(m.start(), matching_brace(text, m.end() - 1))
              for m in re.finditer(r"@media\s+print\s*\{", text)]
    for m in RE_FONT_PX.finditer(text):
        size = float(m.group(1)) * (16 if m.group(2) == "rem" else 1)
        if 0 < size < 12 and not any(a <= m.start() < b for a, b in prints):
            f.add("tiny-text", m.start())
    if f.ext in SCRIPTED:
        for m in RE_FONT_NUM.finditer(text):
            if 0 < float(m.group(1)) < 12:
                f.add("tiny-text", m.start())


def check_classes(f: File, shared: dict) -> None:
    for value, at in classes(f):
        words = set(value.split())
        if "transition-all" in words:
            f.add("transition-all", at + value.find("transition-all"))
        for w in ("h-screen", "min-h-screen", "h-[100vh]", "min-h-[100vh]"):
            if w in words and not re.search(r"\bh-(?:svh|dvh|\[100[sd]vh\])", value):
                f.add("viewport-100vh", at + value.find(w))
        removed = next((w for w in ("focus:outline-none", "outline-none") if w in words), None)
        if removed and not shared["focus"] and not re.search(
                r"focus(?:-visible|-within)?:(?!outline-none)[\w\[-]+", value):
            f.add("focus-removed", at + value.find(removed))
        a, b = RE_TW_FROM.search(value), RE_TW_REST.findall(value)
        if a:
            colours = {a.group(1), *b}
            if b and colours & {"purple", "violet", "indigo", "fuchsia"} and len(colours) > 1:
                f.add("purple-gradient", at + a.start())
        for m in RE_TW_TEXT.finditer(value):
            if float(m.group(1)) * (16 if m.group(2) == "rem" else 1) < 12:
                f.add("tiny-text", at + m.start())


def check_markup(f: File) -> None:
    text = f.text
    for m in re.finditer(r"<(?:img|Image)\b" if f.ext in SCRIPTED else r"<img\b", text):
        tag = text[m.start():tag_end(text, m.start())]
        if not re.search(r"(?<![\w-])(?:v-bind:|bind:|:)?alt(?=[\s=/>}])|\{alt\}|\{\s*\.\.\.|v-bind\s*=", tag):
            f.add("img-alt", m.start())
    for pattern in (RE_EMOJI_ALONE, RE_EMOJI_LEAD, RE_EMOJI_PROP):
        for m in pattern.finditer(text):
            f.add("emoji-icon", m.start(1))
    for m in re.finditer(r"<h([12])\b[^>]*>(.*?)</h\1>", text, re.I | re.S):
        words = " ".join(re.sub(r"<[^>]*>", " ", m.group(2)).split())
        parts = re.split(r"(?<=[.!])\s+", words)
        # Two or three sentences of two to four words each, and nothing else in the heading.
        if len(parts) in (2, 3) and words.endswith((".", "!")) and all(2 <= len(p.split()) <= 4 for p in parts):
            f.add("slogan-pair", m.start())
    for m in RE_LOREM.finditer(text):
        f.add("lorem-ipsum", m.start())
    for pattern in (RE_DEFAULT_TITLE, RE_DEFAULT_META):
        for m in pattern.finditer(text):
            f.add("default-title", m.start())
    for m in re.finditer(r"<meta\b[^>]*\bviewport\b[^>]*>", text, re.I):
        if re.search(r"user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0*)?(?![\d.])", m.group(0), re.I):
            f.add("zoom-blocked", m.start())


def check_document(f: File) -> None:
    """Head checks, for whole pages only. Fragments and components have no head."""
    text = f.text
    html = re.search(r"<html\b[^>]*>", text, re.I)
    head = re.search(r"<head\b[^>]*>(.*?)</head>", text, re.I | re.S)
    if f.ext not in {".html", ".htm"} or not (html or re.search(r"<!doctype html", text, re.I)):
        return
    body = head.group(1) if head else text
    at = head.start() if head else (html.start() if html else 0)
    if not html or not re.search(r"\blang\s*=", html.group(0), re.I):
        f.add("missing-lang", html.start() if html else 0)
    if not re.search(r"<title[^>]*>\s*[^\s<]", body, re.I):
        f.add("missing-title", at)
    if not re.search(r"<meta\b[^>]*\bviewport\b", body, re.I):
        f.add("missing-viewport", at)
    if re.search(r"<meta\b[^>]*\bnoindex\b", body, re.I):
        return  # a private page needs no search or share details
    if not re.search(r"<meta\b[^>]*name\s*=\s*[\"']?description\b", body, re.I):
        f.add("missing-description", at)
    if not re.search(r"<meta\b[^>]*og:image\b", body, re.I):
        f.add("missing-og-image", at)


def collect(paths: list[str]) -> list[tuple[Path, str]]:
    found: dict[Path, str] = {}
    for given in paths:
        root = Path(given)
        if not root.exists():
            print(f"audit_ui: no such file or folder: {given}", file=sys.stderr)
            raise SystemExit(2)
        if root.is_file():
            if root.suffix.lower() in EXTENSIONS:
                found.setdefault(root.resolve(), root.as_posix())
            continue
        for folder, dirs, names in os.walk(root):
            dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith("."))
            for name in sorted(names):
                p = Path(folder, name)
                if p.suffix.lower() in EXTENSIONS and ".min." not in name:
                    found.setdefault(p.resolve(), p.as_posix())
    return list(found.items())


def audit(paths: list[str]) -> tuple[list[dict], int]:
    files = [File(p, shown) for p, shown in collect(paths)]
    # A blanket rule in any stylesheet that was scanned covers the files around it.
    shared = {
        "reduced": any(RE_REDUCED_GLOBAL.search(f.text) for f in files if f.ext in {".css", ".scss", ".less"}),
        "focus": any(re.search(r"(?:^|[\s,}*]):focus-visible\s*[,{]", f.text)
                     for f in files if f.ext in {".css", ".scss", ".less"}),
    }
    for f in files:
        check_styles(f, shared)
        check_classes(f, shared)
        if f.ext in MARKUP:
            check_markup(f)
            check_document(f)
    findings = [x for f in files for x in f.findings]
    findings.sort(key=lambda x: (x["path"], x["line"], ORDER[x["severity"]]))
    return findings, len(files)


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("paths", nargs="+", help="files or folders to read")
    parser.add_argument("--json", action="store_true", help="print the findings as JSON")
    parser.add_argument("--strict", action="store_true", help="exit 1 when there are findings")
    args = parser.parse_args()

    findings, count = audit(args.paths)
    if not count:
        print("audit_ui: no html, css, jsx, tsx, vue, svelte or astro files there", file=sys.stderr)
        return 2
    totals = {s: sum(x["severity"] == s for x in findings) for s in ORDER}
    if args.json:
        print(json.dumps({"files": count, "totals": totals, "findings": findings}, indent=2, ensure_ascii=False))
    else:
        for x in findings:
            print(f"{x['path']}:{x['line']}  {x['severity']}  {x['rule']}: {x['what']}")
            print(f"    {x['code']}")
            print(f"    {x['why']}")
        summary = ", ".join(f"{n} {s}" for s, n in totals.items())
        print(f"{len(findings)} places to look at in {count} files ({summary}).")
        if findings:
            print("Each one is a prompt to look, not a verdict.")
    return 1 if args.strict and findings else 0


if __name__ == "__main__":
    raise SystemExit(main())
