#!/usr/bin/env python3
"""Build demo/index.html from the snippet files.

  python scripts/build_demo.py               validate and write demo/index.html
  python scripts/build_demo.py --check       validate and confirm the page is current, write nothing
  python scripts/build_demo.py --keep-going  leave out files that break the contract, still exit 1

Standard library only. The same input always gives the same bytes.
"""
import argparse
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNIPPETS = ROOT / "snippets"
SRC = ROOT / "demo" / "src"
OUT = ROOT / "demo" / "index.html"

# slug, title, one line of introduction, layout, items per row by span on a 12 column grid
GROUPS = [
    ("numbers", "Numbers", "Amounts, prices and totals that show what changed. The true value is there from the first frame.", "stack", [(4, 4, 4)]),
    ("specials", "Specials", "Playful numbers for games, posters, launch pages and fun moments. Not for prices or live data.", "stack", [(4, 4, 4)]),
    ("buttons", "Buttons", "The part people press most. Each one says it was pressed, then says what happened.", "stack", [(3, 3, 3, 3)]),
    ("controls", "Controls", "Switches, fields, menus and sliders that follow the hand and stay usable from a keyboard.", "beside", [(6, 6)]),
    ("surfaces", "Surfaces", "Cards, panels and dialogs that move as one object instead of blinking in and out.", "stack", [(5, 7), (7, 5)]),
    ("screens", "App screens", "The frame around an app or a dashboard. People see it all day, so it stays calm and out of the way.", "row", [(12,)]),
    ("feedback", "Feedback", "Small answers to an action: saved, copied, failed, still working.", "stack", [(4, 4, 4)]),
    ("entrances", "Entrances", "How something arrives. Short, once, and never in the way of reading.", "stack", [(7, 5), (4, 4, 4), (5, 7)]),
    ("page", "Page", "Effects that belong to the whole page, such as scrolling, changing theme and changing view.", "row", [(12,)]),
    ("loops", "Loops", "Fifty six small animations in two inks. One part moves, the rest holds still.", "row", [(12,)]),
    ("craft", "Craft", "Details that hold still. Each one is a rule you can check by looking.", "stack", [(6, 6), (4, 4, 4)]),
]
REQUIRED = ("title", "use", "avoid", "try")
OPTIONAL = ("size", "order", "rule")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Tree(HTMLParser):
    """Collects the top level elements, all ids and stray top level text."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth, self.roots, self.ids, self.stray, self.text = 0, [], [], [], []

    def handle_starttag(self, tag, attrs, closed=False):
        attrs = dict(attrs)
        if self.depth == 0:
            self.roots.append((tag, (attrs.get("class") or "").split()))
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag not in VOID and not closed:
            self.depth += 1

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs, closed=True)

    def handle_endtag(self, tag):
        if tag not in VOID:
            self.depth -= 1

    def handle_data(self, data):
        if data.strip():
            self.text.append(data.strip())
            if self.depth == 0:
                self.stray.append(data.strip()[:40])


def blank_css(css):
    """Replace comments and strings by spaces so that braces and commas can be trusted."""
    return re.sub(r"/\*.*?\*/|\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'", lambda m: " " * len(m[0]), css, flags=re.S)


def rules(css):
    """Yield (prelude, body) for each block at this level."""
    i, start = 0, 0
    while i < len(css):
        if css[i] == ";":
            yield css[start:i].strip(), None
            start = i + 1
        elif css[i] == "{":
            depth, j = 1, i + 1
            while j < len(css) and depth:
                depth += {"{": 1, "}": -1}.get(css[j], 0)
                j += 1
            if depth:
                raise ValueError("a { in the CSS is never closed")
            yield css[start:i].strip(), css[i + 1:j - 1]
            i, start = j - 1, j
        i += 1
    if css[start:].strip():
        raise ValueError("stray text in the CSS: " + css[start:].strip()[:50])


def split_list(selector):
    out, depth, cur = [], 0, ""
    for c in selector:
        depth += {"(": 1, "[": 1, ")": -1, "]": -1}.get(c, 0)
        if c == "," and depth == 0:
            out.append(cur.strip())
            cur = ""
        else:
            cur += c
    return out + [cur.strip()]


def check_css(css, slug, group, errors):
    own = re.compile(r"\.uc-%s(?![a-z0-9])" % re.escape(slug))
    page = re.compile(r"(:root|html|body|::view-transition)")
    for prelude, body in rules(css):
        at = re.match(r"@(-webkit-)?([a-z-]+)\s*(.*)", prelude, re.S)
        if at:
            name, arg = at[2], at[3].strip()
            if name in ("media", "supports", "container", "layer", "starting-style", "scope"):
                if body is not None:
                    check_css(body, slug, group, errors)
            elif name == "keyframes":
                if not arg.startswith(f"uc-{slug}-"):
                    errors.append(f"@keyframes {arg} must start with uc-{slug}-")
            elif name == "property":
                if not arg.startswith(f"--uc-{slug}-"):
                    errors.append(f"@property {arg} must start with --uc-{slug}-")
            elif name in ("view-transition", "position-try") and (group == "page" or name == "position-try"):
                pass
            else:
                errors.append(f"@{name} is not allowed in a snippet")
        elif body is None:
            errors.append(f"declaration outside a rule: {prelude[:50]}")
        else:
            for sel in split_list(prelude):
                if own.match(sel) or (group == "page" and page.match(sel)):
                    continue
                errors.append(f"selector does not start with .uc-{slug}: {' '.join(sel.split())[:70]}")


def u16(s):
    return len(s.encode("utf-16-le")) // 2


def read_snippet(path, group):
    """Return (snippet, errors)."""
    slug, errors = path.stem, []
    src = path.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--(.*?)-->\s*<style>(.*?)</style>(.*?)(?:<script>(.*?)</script>\s*)?\Z", src, re.S)
    if not m:
        return None, ["file must be a header comment, one <style>, the markup, then an optional <script>"]
    head = {}
    for line in m[1].strip().splitlines():
        if not line.strip():
            continue
        k, sep, v = line.partition(":")
        k, v = k.strip(), v.strip()
        if not sep or not v:
            errors.append(f"header line is not 'key: value': {line.strip()[:60]}")
        elif k not in REQUIRED + OPTIONAL:
            errors.append(f"unknown header key '{k}'")
        elif k in head:
            errors.append(f"header key '{k}' is given twice")
        else:
            head[k] = v
    errors += [f"header key '{k}' is missing" for k in REQUIRED if k not in head]
    if group == "craft" and "rule" not in head:
        errors.append("craft snippets need a 'rule' in the header")
    if head.get("size", "wide") not in ("wide", "full"):
        errors.append("size can only be 'wide' or 'full'")
    if not re.fullmatch(r"-?\d+", head.get("order", "0")):
        errors.append("order must be a whole number")
    for k, v in head.items():
        if ";" in v:
            errors.append(f"semicolon in the prose of '{k}'")
    for i, line in enumerate(src.splitlines(), 1):
        if re.search("[\u2013\u2014]|&[mn]dash;", line):
            errors.append(f"line {i}: em dash or en dash")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
        errors.append("file name must be a lower case slug")

    css = blank_css(m[2])
    try:
        check_css(css, slug, group, errors)
    except ValueError as e:
        errors.append(str(e))
    if re.search(r"transition(-property)?\s*:[^;}]*\ball\b", css):
        errors.append("transition: all is not allowed, name the properties")

    markup, script = m[3], m[4]
    if re.search(r"<(style|script)\b", markup):
        errors.append("only one <style> and one <script> are allowed")
    tree = Tree()
    tree.feed(re.sub(r"<!--.*?-->", "", markup, flags=re.S))
    tree.close()
    if len(tree.roots) != 1:
        errors.append(f"markup must have one root element, found {len(tree.roots)}")
    elif f"uc-{slug}" not in tree.roots[0][1]:
        errors.append(f"root element must have class uc-{slug}")
    if tree.stray:
        errors.append(f"text outside the root element: {tree.stray[0]}")
    if tree.depth:
        errors.append("markup has an element that is not closed, or closed twice")
    errors += [f"id '{i}' must start with uc-{slug}" for i in tree.ids if not i.startswith(f"uc-{slug}")]

    def span(k):
        if m[k] is None:
            return None
        a, b = m.span(k)
        inner = m[k]
        a += len(inner) - len(inner.lstrip("\r\n"))
        b -= len(inner) - len(inner.rstrip())
        return [u16(src[:a]), u16(src[:b])]

    return {
        "slug": slug, "group": group, "head": head, "src": src, "css": m[2], "markup": markup.strip("\n").rstrip(),
        "js": script, "order": int(head["order"]) if re.fullmatch(r"-?\d+", head.get("order", "")) else 999,
        "spans": {"css": span(2), "html": span(3), "js": span(4)},
        "words": " ".join([head.get(k, "") for k in ("title", "use", "try", "rule")] + tree.text) + " " + slug + " " + group,
    }, errors


def load(keep_going):
    parts, failed, seen = {}, 0, {}
    names = [g[0] for g in GROUPS]
    for extra in sorted(p.name for p in SNIPPETS.iterdir() if p.is_dir() and p.name not in names):
        print(f"snippets/{extra}: unknown group", file=sys.stderr)
        failed += 1
    for group in names:
        parts[group] = []
        for path in sorted((SNIPPETS / group).glob("*.html")):
            snip, errors = read_snippet(path, group)
            if path.stem in seen:
                errors.append(f"slug is already used in {seen[path.stem]}")
            seen[path.stem] = group
            for e in errors:
                print(f"snippets/{group}/{path.name}: {e}", file=sys.stderr)
            failed += bool(errors)
            if snip and not errors:
                parts[group].append(snip)
        parts[group].sort(key=lambda s: (s["order"], s["slug"]))
    if failed:
        print(f"{failed} problem file(s).", file=sys.stderr)
        if not keep_going:
            sys.exit(1)
    return parts, failed


def token_lines(css):
    """Map each token to its declaration, plus the rules that follow the :root block."""
    block = re.search(r":root\{(.*?)\n\}(.*)", css, re.S)
    decls = {}
    for line in block[1].splitlines():
        m = re.match(r"\s*(--[a-z0-9-]+)\s*:", line)
        if m:
            decls[m[1]] = line.strip()
    return decls, block[2].strip()


def needed_tokens(src, decls, tail):
    local = set(re.findall(r"(--[a-z0-9-]+)\s*:", src))
    names, todo = set(), [t for t in re.findall(r"var\(\s*(--[a-z0-9-]+)", src) if t not in local]
    while todo:
        t = todo.pop()
        if t in decls and t not in names:
            names.add(t)
            todo += re.findall(r"var\(\s*(--[a-z0-9-]+)", decls[t])
    if not names:
        return ""
    lines = ["  color-scheme:light dark;"] + ["  " + decls[t] for t in decls if t in names]
    return ":root{\n" + "\n".join(lines) + "\n}\n" + tail


def spans_for(items, patterns):
    """Give each item a span so that rows of the 12 column grid are always full."""
    out, queue, turn = [], list(items), 0
    while queue:
        row = patterns[turn % len(patterns)]
        if queue[0]["head"].get("size") == "full":
            out.append((queue.pop(0), 12))
            continue
        turn += 1
        if len(row) == 1:
            out.append((queue.pop(0), 12))
            continue
        if queue[0]["head"].get("size") == "wide":
            wide = queue.pop(0)
            mate = next((q for q in queue if q["head"].get("size") not in ("wide", "full")), None)
            if mate is None:
                out.append((wide, 12))
            else:
                queue.remove(mate)
                small = 5 if row[0] != 3 else 4
                pair = [(wide, 12 - small), (mate, small)]
                out += pair if turn % 2 else pair[::-1]
            continue
        run = []
        while queue and len(run) < len(row) and queue[0]["head"].get("size") not in ("wide", "full"):
            run.append(queue.pop(0))
        left = [q for q in queue if q["head"].get("size") not in ("wide", "full")]
        # never leave one item alone in the last row
        if len(row) == 2 and len(run) == 2 and len(left) == 1 and len(queue) == 1:
            run.append(queue.pop(0))
            row = (4, 4, 4)
        elif not queue and len(run) < len(row):
            row = {1: (12,), 2: (7, 5), 3: (4, 4, 4)}[len(run)]
        elif len(row) == 4 and len(left) == 1 and len(queue) == 1:
            queue.insert(0, run.pop())
            row = (4, 4, 4)
        elif len(row) == 3 and len(left) == 1 and len(queue) == 1:
            queue.insert(0, run.pop())
            row = (5, 7)
        elif len(run) < len(row):
            row = {1: (12,), 2: (5, 7), 3: (4, 4, 4)}[len(run)]
        out += list(zip(run, row))
    return out


def esc(s):
    return html.escape(s, quote=True)


def sentence(s):
    return esc(s if s[-1] in ".!?" else s + ".")


def part_html(s, span):
    h, slug = s["head"], s["slug"]
    rule = f'<p class="sh-part__rule">{sentence(h["rule"])}</p>' if "rule" in h else ""
    markup = re.sub(r"[ \t]*<!--.*?-->\n?", "", s["markup"], flags=re.S)
    wide = f' data-{h["size"]}' if "size" in h else ""
    return f"""<article class="sh-part" id="part-{slug}" data-part="{slug}" data-span="{span}"{wide} data-words="{esc(' '.join(s['words'].lower().split()))}">
<div class="sh-stage" data-stage>
{markup}
</div>
<div class="sh-part__text">
<div class="sh-part__head"><h3 class="sh-part__title">{esc(h['title'])}</h3><button class="sh-code-btn" type="button" aria-expanded="false" aria-label="Code for {esc(h['title'])}">Code</button></div>
{rule}<p class="sh-part__try">{sentence(h['try'])}</p>
<dl class="sh-part__notes"><div><dt>Use</dt><dd>{sentence(h['use'])}</dd></div><div><dt>Avoid</dt><dd>{sentence(h['avoid'])}</dd></div></dl>
</div>
</article>"""


def build(parts):
    tokens = (SNIPPETS / "tokens.css").read_text(encoding="utf-8")
    decls, tail = token_lines(tokens)
    flat = [s for g in GROUPS for s in parts[g[0]]]
    used = [g for g in GROUPS if parts[g[0]]]
    bands = []
    for slug, title, intro, layout, patterns in used:
        body = "\n".join(part_html(s, n) for s, n in spans_for(parts[slug], patterns))
        bands.append(f"""<section class="sh-band sh-band--{slug}" id="{slug}" data-band aria-labelledby="sh-h-{slug}">
<header class="sh-band__head"><h2 class="sh-band__title" id="sh-h-{slug}">{title}</h2><p class="sh-band__intro">{intro}</p></header>
<div class="sh-parts" data-layout="{layout}">
{body}
</div>
</section>""")
    data = {s["slug"]: {"title": s["head"]["title"], "src": s["src"], "spans": s["spans"],
                        "tokens": needed_tokens(s["src"], decls, tail)} for s in flat}
    # Every < is written as an escape, so no closing tag can appear inside the data
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"), sort_keys=True).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    fill = {
        "TOKENS": tokens.strip(),
        "SHELL_CSS": (SRC / "shell.css").read_text(encoding="utf-8").strip(),
        "PART_CSS": "\n".join(f"<style>{s['css']}</style>" for s in flat),
        "LINKS": "".join(f'<a href="#{g[0]}">{g[1]}</a>' for g in used),
        "COUNT": str(len(flat)),
        "BANDS": "\n".join(bands),
        "DATA": blob,
        "PART_JS": "\n".join(f"<script>{s['js']}</script>" for s in flat if s["js"]),
        "SHELL_JS": (SRC / "shell.js").read_text(encoding="utf-8").strip(),
    }
    page = (SRC / "shell.html").read_text(encoding="utf-8")
    known = {s["slug"]: s for s in flat}

    def use(m):
        """A part shown a second time, on the first screen. Its radio group needs a name of its own."""
        slug = m[1]
        if slug not in known:
            sys.exit(f"shell.html uses {slug}, which is not a valid snippet")
        markup = re.sub(r"[ \t]*<!--.*?-->\n?", "", known[slug]["markup"], flags=re.S)
        if re.search(r"\sid=", markup):
            sys.exit(f"{slug} has an id, so it cannot be shown twice")
        return re.sub(r'name="([^"]+)"', r'name="\1-top"', markup)

    page = re.sub(r"\{\{USE:([a-z0-9-]+)\}\}", use, page)
    return re.sub(r"\{\{([A-Z_]+)\}\}", lambda m: fill[m[1]], page), len(flat)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--keep-going", action="store_true")
    args = ap.parse_args()
    parts, failed = load(args.keep_going and not args.check)
    page, count = build(parts)
    data = page.replace("\r\n", "\n").encode("utf-8")
    if args.check:
        # Compare text, so a checkout with Windows line endings still counts as current
        if not OUT.exists() or OUT.read_bytes().replace(b"\r\n", b"\n") != data:
            print("demo/index.html is out of date. Run: python scripts/build_demo.py", file=sys.stderr)
            return 1
        print(f"{count} snippets are valid and demo/index.html is current.")
        return 0
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_bytes(data)
    print(f"Wrote demo/index.html, {count} snippets, {len(data) // 1024} KB.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
