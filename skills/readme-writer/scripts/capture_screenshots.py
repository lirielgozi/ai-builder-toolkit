#!/usr/bin/env python3
"""Capture README screenshots of a running app with Playwright.

Shots are steady and repeatable: animations, transitions and the text caret
are switched off, prefers-reduced-motion is set, and each shot waits for the
network to go idle and for web fonts to load.

    desktop  1440x900 CSS px at device scale 2  (2880x1800 PNG)
    phone    390x844 CSS px at device scale 3, mobile + touch  (1170x2532 PNG)

Shots run in order. Shots with the same viewport and colour scheme share one
browser context (cookies, localStorage), so an earlier shot can set up state
that a later one shows, such as items in a cart.

Spec file (JSON): a list of shots, or {"base_url": "...", "shots": [...]}.

    {
      "base_url": "http://localhost:3000",
      "shots": [
        {"name": "home", "path": "/"},
        {"name": "features", "path": "/", "scroll_to": "#features"},
        {"name": "cart-open", "path": "/products/1",
         "click": ["[data-add-to-cart]", "#cart-button"], "wait_for": "#cart[open]"},
        {"name": "settings-dark", "path": "/settings", "color_scheme": "dark"},
        {"name": "phone-home", "path": "/", "viewport": "phone", "hide": [".cookie-banner"]}
      ]
    }

Shot fields:
    name          file name without extension; use descriptive kebab-case (required)
    path          path under --base-url, or a full http(s)/file URL (required)
    viewport      "desktop" (default) or "phone"
    color_scheme  "light" (default) or "dark"
    full_page     true to capture the whole page instead of the viewport
    click         list of CSS selectors, clicked in order
    wait_for      CSS selector that must be visible (checked after the clicks)
    scroll_to     CSS selector scrolled to the top of the viewport
    hide          list of CSS selectors hidden before the shot (cookie banners, chat widgets)
    delay_ms      extra wait before the shot, in milliseconds

Examples:
    python capture_screenshots.py --base-url http://localhost:3000 --spec shots.json
    python capture_screenshots.py --base-url http://localhost:8000 \\
        --shot home=/ --shot pricing=/pricing --phone-shot phone-home=/
    python capture_screenshots.py --base-url ./dist --shot home=index.html --webp-dir docs/images

Needs Playwright (python -m pip install playwright && python -m playwright install chromium).
Exit codes: 0 all shots taken, 1 some shots failed, 2 setup or usage error.
"""
from __future__ import annotations

import argparse
import json
import re
import shlex
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlparse

VIEWPORTS = {
    "desktop": {"viewport": {"width": 1440, "height": 900}, "device_scale_factor": 2},
    "phone": {"viewport": {"width": 390, "height": 844}, "device_scale_factor": 3,
              "is_mobile": True, "has_touch": True},
}
SHOT_KEYS = {"name", "path", "viewport", "color_scheme", "full_page", "wait_for", "click",
             "scroll_to", "hide", "delay_ms"}
NAME_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")

FREEZE_CSS = """
*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  caret-color: transparent !important;
  scroll-behavior: auto !important;
}
"""

# Runs before any page script on every page, so the CSS is in place early.
FREEZE_INIT_SCRIPT = """
(() => {
  const add = () => {
    if (document.querySelector('style[data-readme-shots]')) return;
    const s = document.createElement('style');
    s.setAttribute('data-readme-shots', '');
    s.textContent = %s;
    (document.head || document.documentElement).appendChild(s);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', add, { once: true });
  } else {
    add();
  }
})();
""" % json.dumps(FREEZE_CSS)

WAIT_FOR_IMAGES_JS = """
async (timeoutMs) => {
  const pending = [...document.images].filter(i => !i.complete);
  const done = Promise.all(pending.map(i => new Promise(r => {
    i.addEventListener('load', r, { once: true });
    i.addEventListener('error', r, { once: true });
  })));
  await Promise.race([done, new Promise(r => setTimeout(r, timeoutMs))]);
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  return true;
}
"""

SCROLL_THROUGH_JS = """
async () => {
  const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise(r => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
}
"""


class SpecError(ValueError):
    pass


def _utf8_console() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass


def normalize_base_url(value: str) -> str:
    """Accept http(s)://, file://, or a local folder/file path."""
    parsed = urlparse(value)
    if parsed.scheme in ("http", "https", "file"):
        return value
    if len(parsed.scheme) == 1 or not parsed.scheme:  # plain path, incl. Windows drive "C:"
        path = Path(value).expanduser().resolve()
        if not path.exists():
            raise SpecError(f"--base-url is neither a URL nor an existing path: {value}")
        return path.as_uri()
    raise SpecError(f"--base-url must be http(s)://, file:// or a local path, not {value!r}")


def join_url(base: str, path: str) -> str:
    if re.match(r"^(https?|file)://", path):
        return path
    return base.rstrip("/") + "/" + path.lstrip("/")


def _as_list(value, field: str, name: str) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        return [value]
    if isinstance(value, list) and all(isinstance(v, str) for v in value):
        return value
    raise SpecError(f"shot {name!r}: {field} must be a selector or a list of selectors")


def validate_shot(raw: dict, index: int) -> dict:
    if not isinstance(raw, dict):
        raise SpecError(f"shot #{index + 1} must be an object, not {type(raw).__name__}")
    unknown = set(raw) - SHOT_KEYS
    name = raw.get("name")
    label = name or f"#{index + 1}"
    if unknown:
        raise SpecError(f"shot {label!r}: unknown field(s) {sorted(unknown)}; "
                        f"allowed: {sorted(SHOT_KEYS)}")
    if not isinstance(name, str) or not NAME_RE.match(name):
        raise SpecError(f"shot {label!r}: name must be a plain file name such as 'cart-open'")
    if not isinstance(raw.get("path"), str):
        raise SpecError(f"shot {name!r}: path is required, e.g. \"/\" or \"/pricing\"")
    viewport = raw.get("viewport", "desktop")
    if viewport not in VIEWPORTS:
        raise SpecError(f"shot {name!r}: viewport must be 'desktop' or 'phone'")
    scheme = raw.get("color_scheme", "light")
    if scheme not in ("light", "dark"):
        raise SpecError(f"shot {name!r}: color_scheme must be 'light' or 'dark'")
    delay = raw.get("delay_ms", 0)
    if not isinstance(delay, (int, float)) or delay < 0:
        raise SpecError(f"shot {name!r}: delay_ms must be a number of milliseconds")
    for field in ("wait_for", "scroll_to"):
        if raw.get(field) is not None and not isinstance(raw[field], str):
            raise SpecError(f"shot {name!r}: {field} must be one CSS selector")
    return {
        "name": name, "path": raw["path"], "viewport": viewport, "color_scheme": scheme,
        "full_page": bool(raw.get("full_page", False)), "wait_for": raw.get("wait_for"),
        "click": _as_list(raw.get("click"), "click", name),
        "scroll_to": raw.get("scroll_to"),
        "hide": _as_list(raw.get("hide"), "hide", name), "delay_ms": int(delay),
    }


def load_spec(path: Path) -> tuple[str | None, list[dict]]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise SpecError(f"spec file not found: {path}")
    except json.JSONDecodeError as exc:
        raise SpecError(f"spec file {path} is not valid JSON: {exc}")
    base = None
    if isinstance(data, dict):
        base = data.get("base_url")
        data = data.get("shots")
    if not isinstance(data, list) or not data:
        raise SpecError("spec must be a non-empty list of shots or {\"shots\": [...]}")
    return base, data


def parse_cli_shot(value: str, viewport: str) -> dict:
    name, sep, path = value.partition("=")
    if not sep or not name or not path:
        raise SpecError(f"expected NAME=PATH, got {value!r}")
    return {"name": name.strip(), "path": path.strip(), "viewport": viewport}


def _hint(exc: Exception) -> str:
    text = str(exc)
    if "ERR_CONNECTION_REFUSED" in text or "ERR_NAME_NOT_RESOLVED" in text:
        return " (is the app running at that address?)"
    if "ERR_FILE_NOT_FOUND" in text:
        return " (that file does not exist; check --base-url and the path)"
    if "Timeout" in text:
        return " (timed out; check the selector, or raise --timeout)"
    return ""


def take_shot(page, shot: dict, url: str, out_png: Path, timeout_ms: int) -> list[str]:
    """Take one screenshot. Returns notes (non-fatal problems)."""
    notes: list[str] = []
    page.goto(url, wait_until="load", timeout=timeout_ms)

    def settle(limit_ms: int) -> None:
        try:
            page.wait_for_load_state("networkidle", timeout=limit_ms)
        except Exception:
            notes.append("network never went idle (polling or streaming?); took the shot anyway")
        page.evaluate(WAIT_FOR_IMAGES_JS, 5000)

    settle(timeout_ms)
    if shot["hide"]:
        css = ",\n".join(shot["hide"]) + " { display: none !important; }"
        page.add_style_tag(content=css)
    for selector in shot["click"]:
        page.locator(selector).first.click(timeout=timeout_ms)
        page.wait_for_timeout(300)
        try:
            page.wait_for_load_state("networkidle", timeout=5000)
        except Exception:
            pass
    if shot["wait_for"]:
        page.wait_for_selector(shot["wait_for"], state="visible", timeout=timeout_ms)
    if shot["full_page"]:
        page.evaluate(SCROLL_THROUGH_JS)  # triggers lazy-loaded images
    if shot["scroll_to"]:
        page.locator(shot["scroll_to"]).first.evaluate(
            "e => e.scrollIntoView({block: 'start', behavior: 'instant'})")
    page.wait_for_timeout(250 + shot["delay_ms"])
    page.evaluate(WAIT_FOR_IMAGES_JS, 5000)
    page.screenshot(path=str(out_png), full_page=shot["full_page"],
                    animations="disabled", caret="hide")
    return notes


def png_size(path: Path) -> tuple[int, int]:
    with path.open("rb") as fh:
        head = fh.read(24)
    if head[:8] == b"\x89PNG\r\n\x1a\n":
        return int.from_bytes(head[16:20], "big"), int.from_bytes(head[20:24], "big")
    return 0, 0


def safe_output(out: Path, out_dir: Path) -> bool:
    """False when writing out would follow a link (for example one planted in a
    cloned repo's image folder) or land outside out_dir."""
    if out.is_symlink():
        return False
    try:
        out.resolve().relative_to(out_dir.resolve())
    except (OSError, ValueError, RuntimeError):
        return False
    return True


def run(shots: list[dict], base_url: str, out_dir: Path, timeout_ms: int) -> list[Path]:
    from playwright.sync_api import sync_playwright  # main() checked that it is installed

    out_dir.mkdir(parents=True, exist_ok=True)
    taken: list[Path] = []
    failures = 0
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch()
        except Exception as exc:
            if "Executable doesn't exist" in str(exc) or "playwright install" in str(exc):
                raise RuntimeError("Chromium for Playwright is not installed. Run:\n"
                                   f"  \"{sys.executable}\" -m playwright install chromium")
            raise
        contexts = {}
        try:
            for shot in shots:
                key = (shot["viewport"], shot["color_scheme"])
                if key not in contexts:
                    ctx = browser.new_context(color_scheme=shot["color_scheme"],
                                              reduced_motion="reduce",
                                              **VIEWPORTS[shot["viewport"]])
                    ctx.add_init_script(FREEZE_INIT_SCRIPT)
                    contexts[key] = ctx
                url = join_url(base_url, shot["path"])
                out_png = out_dir / f"{shot['name']}.png"
                page = contexts[key].new_page()
                try:
                    if not safe_output(out_png, out_dir):
                        raise RuntimeError(f"{out_png} is a link or leads outside {out_dir}; "
                                           "not writing through it")
                    notes = take_shot(page, shot, url, out_png, timeout_ms)
                    w, h = png_size(out_png)
                    print(f"{out_png}  ({w}x{h}, {out_png.stat().st_size // 1024} KB, "
                          f"{shot['viewport']}, {url})", flush=True)
                    for note in notes:
                        print(f"  note: {note}")
                    taken.append(out_png)
                except Exception as exc:
                    failures += 1
                    first_line = str(exc).strip().splitlines()[0] if str(exc).strip() else repr(exc)
                    print(f"FAILED {shot['name']} ({url}): {first_line}{_hint(exc)}",
                          file=sys.stderr)
                finally:
                    page.close()
        finally:
            for ctx in contexts.values():
                ctx.close()
            browser.close()
    if failures:
        print(f"{failures} shot(s) failed.", file=sys.stderr)
    return taken


def convert_or_explain(pngs: list[Path], webp_dir: Path) -> int:
    """Convert with to_webp.py in this process if Pillow is here, else print the command."""
    script_dir = Path(__file__).resolve().parent
    to_webp_path = script_dir / "to_webp.py"
    try:
        import PIL  # noqa: F401
        have_pillow = True
    except ImportError:
        have_pillow = False
    if not have_pillow:
        cmd = ["python", str(to_webp_path), *[str(p) for p in pngs], "--out", str(webp_dir)]
        line = (subprocess.list2cmdline(cmd) if sys.platform == "win32"
                else " ".join(shlex.quote(c) for c in cmd))
        print("\nPillow is not installed in this Python, so the PNGs were not converted.")
        print("Convert them with any Python that has Pillow:")
        print("  " + line)
        return 0
    sys.path.insert(0, str(script_dir))
    import to_webp  # noqa: E402  (sibling script)
    print(f"\nConverting to WebP in {webp_dir}:")
    results = to_webp.convert_images(pngs, webp_dir)
    return to_webp.print_report(results, webp_dir, budget_kb=1024)


def main(argv: list[str] | None = None) -> int:
    _utf8_console()
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base-url",
                        help="where the app runs: http(s)://..., file://..., or a local folder")
    parser.add_argument("--spec", type=Path, help="JSON spec file listing the shots")
    parser.add_argument("--shot", action="append", default=[], metavar="NAME=PATH",
                        help="a desktop shot, e.g. home=/ (repeatable)")
    parser.add_argument("--phone-shot", action="append", default=[], metavar="NAME=PATH",
                        help="a phone shot, e.g. phone-home=/ (repeatable)")
    parser.add_argument("--out", type=Path,
                        help="folder for the PNGs (default: a new temp folder outside the repo)")
    parser.add_argument("--webp-dir", type=Path,
                        help="also convert the PNGs to WebP here, e.g. docs/images "
                             "(needs Pillow; otherwise prints the to_webp.py command)")
    parser.add_argument("--timeout", type=int, default=30,
                        help="seconds to wait for pages and selectors (default 30)")
    args = parser.parse_args(argv)

    try:
        spec_base, raw_shots = (None, [])
        if args.spec:
            spec_base, raw_shots = load_spec(args.spec)
        raw_shots = list(raw_shots)
        raw_shots += [parse_cli_shot(v, "desktop") for v in args.shot]
        raw_shots += [parse_cli_shot(v, "phone") for v in args.phone_shot]
        if not raw_shots:
            raise SpecError("nothing to capture: give --spec and/or --shot / --phone-shot")
        base = args.base_url or spec_base
        if not base:
            raise SpecError("--base-url is required (or put base_url in the spec)")
        base_url = normalize_base_url(base)
        shots = [validate_shot(s, i) for i, s in enumerate(raw_shots)]
        names = [s["name"] for s in shots]
        dupes = sorted({n for n in names if names.count(n) > 1})
        if dupes:
            raise SpecError(f"shot names must be unique; repeated: {dupes}")
    except SpecError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2

    try:
        import playwright.sync_api  # noqa: F401
    except ImportError:
        print(f"Error: Playwright is not installed in this Python ({sys.executable}).\n"
              "Use a Python that has it, or create a venv outside the repo and run:\n"
              "  python -m pip install playwright pillow\n"
              "  python -m playwright install chromium", file=sys.stderr)
        return 2

    out_dir = args.out or Path(tempfile.mkdtemp(prefix="readme-shots-"))
    try:
        taken = run(shots, base_url, out_dir, args.timeout * 1000)
    except RuntimeError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2
    finally:
        if not args.out and out_dir.is_dir() and not any(out_dir.iterdir()):
            out_dir.rmdir()
    if not taken:
        print("No screenshots were taken.", file=sys.stderr)
        return 1
    print(f"\n{len(taken)} of {len(shots)} screenshot(s) in {out_dir}")

    if taken and args.webp_dir:
        if convert_or_explain(taken, args.webp_dir):
            return 1
    return 0 if len(taken) == len(shots) else 1


if __name__ == "__main__":
    sys.exit(main())
