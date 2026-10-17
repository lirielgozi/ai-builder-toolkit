#!/usr/bin/env python3
"""Convert screenshots (PNG/JPG) into small WebP files for a README.

Each image is resized (never enlarged) with LANCZOS and saved as WebP. Desktop
shots default to 1600 px wide, which stays sharp on high-density screens when
GitHub shows them at 400-900 px. Phone shots default to 560 px wide, because
they sit in a row at about 260 px.

An image counts as a phone shot when its file name contains "phone" or
"mobile", or when it is portrait and at most 1300 px wide (a 390 px phone
viewport captured at device scale 2 or 3). A full-page desktop shot is also
portrait, but far wider than that, so it is not mistaken for one.

Output names are kebab-case versions of the input names ("Home Page.png" ->
"home-page.webp"). Existing files with the same name are replaced. Transparency
is kept; EXIF and XMP metadata (camera, location) are dropped.

Examples:
    python to_webp.py shots/ --out docs/images
    python to_webp.py home.png cart.png --out docs/images --quality 80
    python to_webp.py shots/ --out docs/images --max-width 1400 --phone-width 520

Needs Pillow with WebP support (python -m pip install pillow).
Exit codes: 0 done, 1 some files failed, 2 setup or usage error.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

INPUT_SUFFIXES = {".png", ".jpg", ".jpeg"}
OUTPUT_SUFFIXES = {".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".avif"}
PHONE_NAME_RE = re.compile(r"phone|mobile", re.IGNORECASE)
PHONE_MAX_PIXEL_WIDTH = 1300


def _utf8_console() -> None:
    """Keep Windows consoles from crashing on non-ASCII output."""
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass


def load_pillow():
    """Return the PIL.Image module, or raise RuntimeError with a fix."""
    try:
        from PIL import Image, features
    except ImportError as exc:
        raise RuntimeError(
            f"Pillow is not installed in this Python ({sys.executable}).\n"
            "Install it with:  python -m pip install pillow\n"
            "or run this script with a Python that already has it."
        ) from exc
    if not features.check("webp"):
        raise RuntimeError(
            f"This Pillow build ({sys.executable}) has no WebP support. "
            "Reinstall it with:  python -m pip install --force-reinstall pillow"
        )
    return Image


def kebab(stem: str) -> str:
    """'Home Page_v2' -> 'home-page-v2'."""
    name = re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-")
    return name or "image"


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


def collect_inputs(items: list[str]) -> list[Path]:
    """Expand files and folders (non-recursive) into a sorted list of images."""
    found: list[Path] = []
    for item in items:
        path = Path(item)
        if path.is_dir():
            found.extend(sorted(p for p in path.iterdir()
                                if p.is_file() and p.suffix.lower() in INPUT_SUFFIXES))
        elif path.is_file():
            if path.suffix.lower() not in INPUT_SUFFIXES:
                raise ValueError(f"Not a PNG or JPG file: {path}")
            found.append(path)
        else:
            raise FileNotFoundError(f"No such file or folder: {path}")
    unique: list[Path] = []
    seen = set()
    for path in found:
        key = path.resolve()
        if key not in seen:
            seen.add(key)
            unique.append(path)
    return unique


def is_phone_shot(path: Path, width: int, height: int) -> bool:
    if PHONE_NAME_RE.search(path.stem):
        return True
    return height > width and width <= PHONE_MAX_PIXEL_WIDTH


def convert_images(paths: list[Path], out_dir: Path, max_width: int = 1600,
                   phone_width: int = 560, quality: int = 84,
                   auto_phone: bool = True) -> list[dict]:
    """Convert images to WebP in out_dir. Returns one result dict per input.

    Each dict has: source, output, width, height, bytes, phone, error.
    """
    Image = load_pillow()
    resample = getattr(Image, "Resampling", Image).LANCZOS
    out_dir.mkdir(parents=True, exist_ok=True)

    names: dict[str, Path] = {}
    results: list[dict] = []
    for src in paths:
        result = {"source": str(src), "output": None, "width": 0, "height": 0,
                  "bytes": 0, "phone": False, "error": None}
        results.append(result)
        name = kebab(src.stem)
        if name in names:
            result["error"] = (f"both {names[name].name} and {src.name} would become "
                               f"{name}.webp; rename one of them")
            continue
        names[name] = src
        try:
            with Image.open(src) as im:
                im.load()
                phone = auto_phone and is_phone_shot(src, im.width, im.height)
                target = phone_width if phone else max_width
                has_alpha = im.mode in ("RGBA", "LA") or (
                    im.mode == "P" and "transparency" in im.info)
                im = im.convert("RGBA" if has_alpha else "RGB")
                if im.width > target:
                    height = max(1, round(im.height * target / im.width))
                    im = im.resize((target, height), resample)
                out = out_dir / f"{name}.webp"
                if not safe_output(out, out_dir):
                    raise ValueError(f"{out} is a link or leads outside {out_dir}; "
                                     "not writing through it")
                # exif/xmp empty: never carry camera or location metadata into the repo.
                im.save(out, "WEBP", quality=quality, method=6, exif=b"", xmp=b"")
                result.update(output=str(out), width=im.width, height=im.height,
                              bytes=out.stat().st_size, phone=phone)
        except Exception as exc:  # report and carry on with the others
            result["error"] = f"{type(exc).__name__}: {exc}"
    return results


def folder_image_bytes(folder: Path) -> tuple[int, int]:
    files = [p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in OUTPUT_SUFFIXES]
    return len(files), sum(p.stat().st_size for p in files)


def print_report(results: list[dict], out_dir: Path, budget_kb: int) -> int:
    """Print sizes and totals. Returns the number of failed files."""
    failed = 0
    written = 0
    total = 0
    for r in results:
        if r["error"]:
            failed += 1
            print(f"  FAILED  {Path(r['source']).name}: {r['error']}")
            continue
        written += 1
        total += r["bytes"]
        kind = "phone" if r["phone"] else "desktop"
        print(f"  {Path(r['output']).name:32} {r['width']:>5}x{r['height']:<5} "
              f"{r['bytes'] / 1024:7.1f} KB  ({kind}, from {Path(r['source']).name})")
    print(f"Total written: {total / 1024:.1f} KB in {written} file(s) -> {out_dir}")
    count, folder_total = folder_image_bytes(out_dir)
    if count > written:
        print(f"All images in {out_dir}: {folder_total / 1024:.1f} KB in {count} file(s)")
    if folder_total > budget_kb * 1024:
        print(f"WARNING: images in {out_dir} total {folder_total / 1024:.0f} KB, over the "
              f"{budget_kb} KB budget. Drop a shot, lower --quality, or narrow --max-width.")
    return failed


def main(argv: list[str] | None = None) -> int:
    _utf8_console()
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("inputs", nargs="+", help="PNG/JPG files or folders containing them")
    parser.add_argument("--out", required=True, type=Path,
                        help="folder for the WebP files, e.g. docs/images")
    parser.add_argument("--max-width", type=int, default=1600,
                        help="maximum width for desktop shots in pixels (default 1600)")
    parser.add_argument("--phone-width", type=int, default=560,
                        help="maximum width for phone shots in pixels (default 560)")
    parser.add_argument("--quality", type=int, default=84,
                        help="WebP quality 1-100 (default 84)")
    parser.add_argument("--no-auto-phone", action="store_true",
                        help="treat every image as a desktop shot")
    parser.add_argument("--budget-kb", type=int, default=1024,
                        help="warn when the images in --out total more than this (default 1024)")
    args = parser.parse_args(argv)

    if not 1 <= args.quality <= 100:
        parser.error("--quality must be between 1 and 100")
    if args.max_width < 16 or args.phone_width < 16:
        parser.error("--max-width and --phone-width must be at least 16")

    try:
        load_pillow()
        paths = collect_inputs(args.inputs)
    except (RuntimeError, ValueError, FileNotFoundError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2
    if not paths:
        print("Error: no PNG or JPG files found in the given inputs.", file=sys.stderr)
        return 2

    results = convert_images(paths, args.out, args.max_width, args.phone_width,
                             args.quality, auto_phone=not args.no_auto_phone)
    failed = print_report(results, args.out, args.budget_kb)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
