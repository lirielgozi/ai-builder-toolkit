"""One sheet with every picture, light and dark, at README size and at 415 px. python overview.py"""
import base64, json, pathlib, tempfile
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(tempfile.gettempdir()) / "toolkit-pictures-overview.png"
S = pathlib.Path(__file__).resolve().parent; R = S.parent; D = S.parent
P = json.loads((S / "palette.json").read_text("utf8")); N = list(P["skills"])
u = lambda p: f"data:image/{p.suffix[1:]};base64," + base64.b64encode(p.read_bytes()).decode()
def col(t):
    i = lambda n: u(R / f"{n}-{t}.webp")
    cell = lambda n: f'<div><img src="{i("skill-"+n)}"><p><img class="ic" src="{i("icon-"+n)}"><b>{n}</b></p></div>'
    sw = "".join(f'<span style="background:{c[t]["ground"]};color:{c[t]["on"]}">{c["color"]}</span>' for c in [*P["skills"].values(), *P["next"]])
    return f'''<section class="{t}"><img src="{u(D / f"banner-{t}.webp")}"><div class="g">{"".join(map(cell, N))}</div>
<h3>One at full README width</h3><img src="{i("skill-secure-by-design")}">
<h3>Before</h3><img src="{i("readme-before")}"><h3>After</h3><img src="{i("readme-after")}">
<h3>Colours: four in use, three waiting</h3><div class="sw">{sw}</div></section>'''
H = '''<!doctype html><meta charset="utf-8"><style>body{margin:0;display:flex;width:1500px;font:600 15px "Segoe UI",sans-serif}section{width:750px;padding:28px 26px;box-sizing:border-box}
.light{background:#fff;color:#1f2328}.dark{background:#0d1117;color:#f0f6fc}img{width:100%;display:block}.g{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}
p{display:flex;gap:8px;align-items:center;margin:8px 0 4px}.ic{width:24px}h3{margin:26px 0 10px;font-size:17px}.sw{display:flex;gap:6px}.sw span{flex:1;padding:18px 0 18px 10px;border-radius:10px;font-size:14px}</style>'''
with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"]); g = b.new_page(viewport={"width": 1500, "height": 900})
    g.set_content(H + col("light") + col("dark")); g.wait_for_timeout(500)
    g.screenshot(path=str(OUT), full_page=True); b.close()
print(OUT)
