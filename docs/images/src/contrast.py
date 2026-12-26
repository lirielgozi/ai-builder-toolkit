"""Contrast of every text pair in palette.json. Fails under 4.5."""
import json, pathlib, sys
P = json.loads((pathlib.Path(__file__).parent / "palette.json").read_text("utf8"))
def lum(h):
    v = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    v = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def cr(a, b):
    a, b = sorted((lum(a), lum(b)), reverse=True)
    return (a + .05) / (b + .05)
bad = 0
for name, c in [*P["skills"].items(), *((n["color"] + " (next)", n) for n in P["next"])]:
    for t in ("light", "dark"):
        k, s = c[t], P["shared"][t]
        page = "#ffffff" if t == "light" else "#0d1117"
        r = {"on/ground": cr(k["on"], k["ground"]), "onSolid/solid": cr(k["onSolid"], k["solid"]), "text/card": cr(k["text"], s["card"]),
             "text/tint": cr(k["text"], k["tint"]), "text/page": cr(k["text"], page), "ink/tint": cr(s["ink"], k["tint"]), "muted/card": cr(s["muted"], s["card"])}
        low = min(r, key=r.get); bad += r[low] < 4.5
        print(f"{name:20}{t:6} lowest {r[low]:.2f} ({low})")
sys.exit(bool(bad))
