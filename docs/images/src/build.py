#!/usr/bin/env python3
"""Build the README pictures of the skills.   python docs/images/src/build.py [skill ...]

Without a name it builds everything into docs/images. Needs Python 3.9 or later, Playwright with
Chromium, Pillow, and network access for two web fonts and the files of the README render check.

A picture for a new skill:
  1. In palette.json, move the first colour of "next" into "skills" under the skill's name.
  2. Draw icons/<skill>.svg on a 64 grid. Colour "P" is the drawing, "T" is the tile behind it.
  3. Write parts/<skill>.json (headline, with \\n where a line ends, and alt text) and
     parts/<skill>.html (the right side, about 470 px wide, text at 22 px or more so that it
     stays readable at half size).
  4. Run build.py <skill>, then contrast.py, then overview.py, and look at the sheet it makes.

The numbers in the pictures come from samples/. Run a sample again when what it shows changes:
  ac-03    result.txt: the output of `node --test`, then again with FIXED=1
  infra    plan.txt: `tofu test -verbose` with plan.tftest.hcl on the app-storage module
  bin-night  the README before (bin-night-before.md) and after the readme-writer skill
"""
import argparse, base64, html, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

SRC = Path(__file__).resolve().parent
TOOLKIT = SRC.parents[2]
OUT, WORK = SRC.parent, Path(tempfile.gettempdir()) / "toolkit-pictures"
SNIPPETS = TOOLKIT / "skills/ui-craft/snippets"
PAL = json.loads((SRC / "palette.json").read_text("utf8"))
THEMES = ("light", "dark")
read = lambda p: Path(p).read_text("utf8")


def icon(name, theme, in_picture=False):
    c = PAL["skills"][name][theme]
    if in_picture:  # on the coloured ground the tile takes the text colour, so it always stands out
        c = {"solid": c["on"], "onSolid": c["ground"]}
    body = read(SRC / f"icons/{name}.svg").replace('"P"', f'"{c["onSolid"]}"').replace('"T"', f'"{c["solid"]}"')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="15" fill="{c["solid"]}"/>{body}</svg>'


def ac03():
    """Rows from the real output of samples/ac-03 (first run, then after the fix)."""
    first, after = read(SRC / "samples/ac-03/result.txt").split("== after the fix")
    allow = ("/", "/login")
    tick, warn = '<svg viewBox="0 0 24 24"><path d="m4 13 5 5L20 6"/></svg>', '<svg viewBox="0 0 24 24"><path d="M12 4v10M12 20v.01"/></svg>'
    rows = ""
    for code, path in re.findall(r"^(\d+) GET (\S+)$", first, re.M):
        bad = code == "200" and path not in allow
        say = "opened to anyone" if bad else "public, as planned" if code == "200" else "login needed"
        rows += f'<li class="{"bad" if bad else ""}"><span class="mono">{path}</span><span>{say}</span>{warn if bad else tick}</li>'
    passed, failed = (re.search(rf"{w} (\d+)", after)[1] for w in ("pass", "fail"))
    return rows, f"{passed} pass, {failed} fail"


def plan():
    add, change, destroy = re.search(r"Plan: (\d+) to add, (\d+) to change, (\d+) to destroy", read(SRC / "samples/infra/plan.txt")).groups()
    return "".join(f"<div><b>{n}</b><span>{w}</span></div>" for n, w in ((add, "to add"), (change, "to change"), (destroy, "to destroy")))


def tree():
    f = '<svg viewBox="0 0 24 24"><path d="M2 6a2 2 0 0 1 2-2h5l2.500 3H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/></svg>'
    return "".join(f'<p class="{"on" if n == "stage" else ""}">{f}<span>{n}</span></p>' for n in ("terraform", "bootstrap", "modules", "shared", "stage", "prod"))


def fill(name, theme):
    c = {**PAL["shared"][theme], **PAL["skills"][name][theme], "shade": "#0a1020"}
    meta = json.loads(read(SRC / f"parts/{name}.json"))
    stage = read(SRC / f"parts/{name}.html")
    stage = re.sub(r"\{\{snippet:([\w/-]+)\}\}", lambda m: read(SNIPPETS / f"{m[1]}.html"), stage)
    stage = re.sub(r"\{\{img:([\w-]+)\}\}", lambda m: "data:image/png;base64," + base64.b64encode((WORK / f"readme-{m[1]}-{theme}.png").read_bytes()).decode(), stage)
    rows, after = ac03()
    parts = {"ac03_rows": rows, "ac03_after": after, "plan": plan(), "tree": tree()}
    for k, v in parts.items():
        stage = stage.replace("{{" + k + "}}", v)
    page = read(SRC / "template.html")
    for k, v in {"theme": theme, "tokens": read(SNIPPETS / "tokens.css"), "vars": "".join(f"--p-{k}:{v};" for k, v in c.items()),
                 "name": name, "headline": html.escape(meta["headline"]), "icon": icon(name, theme, True), "stage": stage}.items():
        page = page.replace("{{" + k + "}}", v)
    return page


def captures():
    """Render the sample README before and after with readme-writer's own render check, at 2x, badges included."""
    check = WORK / "render_check_2x.py"
    check.write_text(read(TOOLKIT / "skills/readme-writer/scripts/render_check.py").replace("device_scale_factor=1", "device_scale_factor=2"), "utf8")
    sample = WORK / "after-repo"
    shutil.rmtree(sample, ignore_errors=True)
    shutil.copytree(SRC / "samples/bin-night", sample)
    shutil.copytree(SRC / "badges", sample / "badges")
    md = sample / "README.md"
    md.write_text(re.sub(r"https://img\.shields\.io/badge/(\w+)-[^\"]+", r"badges/\1.svg", md.read_text("utf8")), "utf8")
    before = WORK / "before-repo"
    before.mkdir(exist_ok=True)
    shutil.copy(SRC / "samples/bin-night-before.md", before / "README.md")
    for repo, tag, bottom in ((before, "before", None), (sample, "after", 980)):
        subprocess.run([sys.executable, str(check), str(repo / "README.md"), "--repo-root", str(repo), "--out", str(WORK / f"cap-{tag}")], check=True, capture_output=True)
        for t in THEMES:
            im = Image.open(WORK / f"cap-{tag}/readme-{t}.png").convert("RGB")
            h = bottom * 2 if bottom else 404
            im = im.crop((0, 0, im.width, h))
            im.save(WORK / f"readme-{tag}-{t}.png")
            webp(im, f"readme-{tag}-{t}", 1400)


def webp(im, name, width, quality=72):
    OUT.mkdir(exist_ok=True)
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", quality=quality, method=6)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="*")
    names = ap.parse_args().names or list(PAL["skills"])
    WORK.mkdir(exist_ok=True)
    if "readme-writer" in names:
        captures()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--disable-gpu"])
        for name in names:
            for t in THEMES:
                pg = b.new_context(viewport={"width": 830, "height": 470}, device_scale_factor=2, color_scheme=t).new_page()
                pg.set_content(fill(name, t), wait_until="networkidle")
                pg.evaluate("document.fonts.ready")
                pg.evaluate("document.querySelectorAll('.uc-toggle-squash input').forEach(i=>i.checked=true)")
                pg.wait_for_timeout(900)
                wide = pg.evaluate("(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.say h1')); return r.getBoundingClientRect().width })()")
                if wide > 270:
                    sys.exit(f"{name}: the headline is {wide:.0f} px wide and the limit is 270. Break the lines earlier.")
                shot = WORK / f"skill-{name}-{t}.png"
                pg.screenshot(path=str(shot))
                webp(Image.open(shot).convert("RGB"), f"skill-{name}-{t}", 1400, 66)
                ic = b.new_context(viewport={"width": 48, "height": 48}, device_scale_factor=3).new_page()
                ic.set_content(f'<style>body{{margin:0}}svg{{display:block}}</style>{icon(name, t)}')
                ic.screenshot(path=str(WORK / "icon.png"), omit_background=True)
                Image.open(WORK / "icon.png").save(OUT / f"icon-{name}-{t}.webp", quality=90, method=6)
        b.close()
    for f in sorted(p for n in names for p in OUT.glob(f"*-{n}-*.webp")):
        print(f"{f.name:40} {Image.open(f).size}  {f.stat().st_size/1024:.1f} KB")


if __name__ == "__main__":
    main()
