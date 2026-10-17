#!/usr/bin/env python3
"""Render a README the way GitHub shows it, check it, and screenshot it.

    python render_check.py README.md [--repo-root .] [--out DIR] [--width 830]
                           [--baseline OLD-README.md]

What it checks, in light and dark mode:
  * every Mermaid diagram draws (each one is rendered on its own, so the exact
    parse error is reported per diagram);
  * every diagram's text stays readable once the diagram is scaled down to the
    column width (default: an error below 11 px);
  * every image loads, with GitHub's case-sensitive paths;
  * every "#anchor" link matches a heading (GitHub's slug rules) or an id;
  * every relative link points at a file or folder that exists in the repo;
  * GitHub alerts use one of the five types GitHub knows.
It also warns about things GitHub strips (style attributes, <style>, <script>,
event handlers), images without alt text, wide tables or code blocks, very
tall diagrams, image weight, tables with an empty header row, a first screen
with no picture or with a tall list of section links, and length.

Image weight: the local images the README shows are split, with git, into
those new or changed in the working tree (untracked, staged or modified) and
those already committed and unchanged. It warns when the new or changed ones
pass about 1 MB. The committed ones are not counted against that budget, since
this change does not add them; above about 1 MB they get a note, and above
about 5 MB a warning suggesting WebP versions. Without git, or outside a git
repository, it warns when all local images together pass about 1 MB.

Length: the summary gives the line count, the words a reader sees without
opening anything (prose, tables, lists, headings and inline code; not code
blocks, diagrams, or the inside of closed <details>, whose summaries do count),
the total words, and the number of <details> blocks. It warns above about
2,500 visible words or 500 lines, and when more words are folded away than are
visible. --baseline OLD.md measures the README being replaced the same way, so
a restructure can be compared with what it replaces.

Nothing is written into the repository and no server is started: the page and
the README's images are served to a headless Chromium from memory and disk under
a fake origin (http://readme.check/). The Markdown renderer, the HTML sanitizer
(DOMPurify), the GitHub CSS and Mermaid come from pinned CDN versions with
integrity hashes, so the check needs network access to those files.

Safety: the check renders untrusted Markdown in a sandboxed headless browser with
network limited to the pinned CDN files. Raw HTML is cleaned with DOMPurify
(no script, style, frames, forms, event handlers or javascript: URLs), only
image and video files are served from the repo, and every other request,
remote images included, is blocked and reported as a warning (not checked).

It is a close approximation, not GitHub itself: footnotes, math, emoji
shortcodes and GitHub's exact Mermaid version are not reproduced. Look at the
README on GitHub once it is pushed.

Output: full-page screenshots readme-light.png / readme-dark.png, the first
screen (the top 1000 px, as a reader first sees it) as first-screen-light.png /
first-screen-dark.png, one crop per diagram, and the page cut into readable
slices, all in --out (default: a new temp folder outside the repo). A
human-readable report goes to stderr and a JSON summary to stdout; the summary's
"images" entry gives local_bytes (all local images), new_or_changed_bytes and
committed_bytes (both null when git could not tell them apart), and "notes"
lists the information that is not a warning.

Exit codes: 0 no errors, 1 errors found, 2 setup or usage error.
Needs Playwright (python -m pip install playwright && python -m playwright install chromium).
"""
from __future__ import annotations

import argparse
import difflib
import json
import mimetypes
import os
import posixpath
import re
import subprocess
import sys
import tempfile
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlparse

# Pinned exact versions, each with its Subresource Integrity hash. The browser
# refuses a file whose hash differs, and the network allowlist (CDN_URLS) lets
# only these exact URLs through. To bump one, change the version and its hash
# together: download the new file and run
#   openssl dgst -sha384 -binary FILE | openssl base64 -A
# (or Python: base64.b64encode(hashlib.sha384(data).digest())), then re-test.
# Never use "latest" or a version range.
GITHUB_MARKDOWN_CSS = "5.5.1"
MARKED = "12.0.2"
MERMAID = "11.4.1"
DOMPURIFY = "3.2.6"
CSS_URL = ("https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/"
           f"{GITHUB_MARKDOWN_CSS}/github-markdown-{{theme}}.min.css")
MARKED_URL = f"https://cdn.jsdelivr.net/npm/marked@{MARKED}/marked.min.js"
MERMAID_URL = f"https://cdn.jsdelivr.net/npm/mermaid@{MERMAID}/dist/mermaid.min.js"
DOMPURIFY_URL = f"https://cdnjs.cloudflare.com/ajax/libs/dompurify/{DOMPURIFY}/purify.min.js"
SRI = {
    CSS_URL.format(theme="light"):
        "sha384-6m5l3OirEPBJwQnP92C6vJDl4iWEkZguzrbksDH3xivPSy/YH52aIdaxpQpFMllj",
    CSS_URL.format(theme="dark"):
        "sha384-AGaO+zXSGq3kp8ZYAuqne8qmuRcij6rRQuUq4TWxQUPQh2KmVlqij+9fOIy9BW9p",
    MARKED_URL: "sha384-/TQbtLCAerC3jgaim+N78RZSDYV7ryeoBCVqTuzRrFec2akfBkHS7ACQ3PQhvMVi",
    MERMAID_URL: "sha384-rbtjAdnIQE/aQJGEgXrVUlMibdfTSa4PQju4HDhN3sR2PmaKFzhEafuePsl9H/9I",
    DOMPURIFY_URL: "sha384-JEyTNhjM6R1ElGoJns4U2Ln4ofPcqzSsynQkmEc/KGy6336qAZl70tDLufbkla+3",
}
CDN_URLS = frozenset(SRI)  # the only URLs outside the fake origin the browser may fetch

ORIGIN = "http://readme.check"
PAGE_NAME = "__readme_check__.html"
WEIGHT_BUDGET = 1024 * 1024            # new or changed images the README shows
COMMITTED_WEIGHT_LIMIT = 5 * 1024 * 1024  # images already committed and unchanged
KNOWN_ALERTS = ("NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION")
THEMES = {
    "light": {"bg": "#ffffff", "border": "#d0d7de", "mermaid": "default"},
    "dark": {"bg": "#0d1117", "border": "#30363d", "mermaid": "dark"},
}
# The only files served from the repo to the browser: what a README can show as
# an image or video. Everything else (source, .git, .env, ...) gets a 404, and
# links are checked in Python against the file system, not through the browser.
MEDIA_TYPES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
               ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml",
               ".avif": "image/avif", ".ico": "image/x-icon", ".mp4": "video/mp4",
               ".webm": "video/webm", ".mov": "video/quicktime"}
# Served files are never documents that may run anything (an SVG opened directly
# would otherwise run its scripts).
FILE_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"

# DOMPurify settings, close to what GitHub keeps in a README: HTML only (no
# inline SVG or MathML), no script, style, frames, plugins or forms, no event
# handlers, no style or data-* attributes, and only safe URL schemes (DOMPurify
# drops javascript: and similar by default).
PURIFY_CONFIG = {
    "USE_PROFILES": {"html": True},
    "FORBID_TAGS": ["script", "style", "iframe", "frame", "frameset", "object", "embed",
                    "form", "button", "textarea", "select", "option", "link", "meta",
                    "base", "template", "noscript", "dialog", "portal"],
    "FORBID_ATTR": ["style", "action", "formaction"],
    "ALLOW_DATA_ATTR": False,
    "ALLOW_UNKNOWN_PROTOCOLS": False,
}


def page_csp() -> str:
    """Content Security Policy of the render page: scripts only from the pinned
    CDN files (no inline script or handlers), no fetch/XHR/WebSocket, no frames.
    Images and video may be requested so blocked ones can be reported; the
    request router decides what actually loads."""
    scripts = " ".join(u for u in CDN_URLS if u.endswith(".js"))
    styles = " ".join(u for u in CDN_URLS if u.endswith(".css"))
    return ("default-src 'none'; "
            f"script-src {scripts}; style-src 'unsafe-inline' {styles}; "
            "img-src * data: blob:; media-src * data: blob:; font-src data:; "
            "connect-src 'none'; frame-src 'none'; worker-src 'none'; object-src 'none'; "
            "base-uri 'none'; form-action 'none'")


PAGE_TEMPLATE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>README check</title>
<meta http-equiv="Content-Security-Policy" content="{csp}">
<link rel="stylesheet" href="{css}" integrity="{css_sri}" crossorigin="anonymous">
<style>
  body {{ margin: 0; background: {bg}; }}
  .markdown-body {{ box-sizing: content-box; width: {width}px; margin: 24px auto;
                    padding: 32px; border: 1px solid {border}; border-radius: 6px; }}
  .mermaid-diagram {{ text-align: center; margin: 0 0 16px; }}
  .mermaid-error {{ text-align: left; white-space: pre-wrap; font: 12px monospace;
                    color: #cf222e; border: 2px dashed #cf222e; padding: 8px; }}
</style>
<script src="{purify}" integrity="{purify_sri}" crossorigin="anonymous"></script>
<script src="{marked}" integrity="{marked_sri}" crossorigin="anonymous"></script>
<script src="{mermaid}" integrity="{mermaid_sri}" crossorigin="anonymous"></script>
</head><body>
<article class="markdown-body" id="readme"></article>
<script type="application/json" id="md-source">{source}</script>
</body></html>
"""

RENDER_JS = r"""
async ({ mermaidTheme, knownAlerts, imageTimeoutMs, firstScreenPx, purifyConfig }) => {
  const out = { fatal: null, sanitized: [], diagrams: [], images: [], sources: [],
                links: [], ids: [], headings: [], overflow: [], alerts: [] };
  const missing = [!window.marked && 'marked', !window.mermaid && 'mermaid',
                   !window.DOMPurify && 'DOMPurify'].filter(Boolean);
  if (missing.length) {
    out.fatal = 'Could not load ' + missing.join(' and ') +
      ' from the CDN. The check needs network access to cdn.jsdelivr.net and cdnjs.cloudflare.com' +
      ' (a file whose integrity hash does not match is refused too).';
    return out;
  }
  const md = JSON.parse(document.getElementById('md-source').textContent);

  // 1. Render, then clean the HTML roughly the way GitHub does, and remember what
  //    was removed. The README is untrusted: DOMPurify (not regexes) does the cleaning.
  marked.use({ gfm: true, breaks: false });
  const purified = DOMPurify.sanitize(marked.parse(md), purifyConfig);
  const describe = (entry) => {
    if (entry.element) {
      const el = entry.element;
      if (el.nodeType !== Node.ELEMENT_NODE) return null;   // comments, stray text
      const tag = el.nodeName.toLowerCase();
      if (tag === 'body' || tag === 'html' || tag === 'head') return null;
      return { what: `<${tag}> element`, sample: (el.outerHTML || '<' + tag + '>') };
    }
    if (entry.attribute) {
      const name = entry.attribute.name.toLowerCase();
      const sample = `${entry.attribute.name}="${entry.attribute.value}"`;
      if (name.startsWith('on')) return { what: 'event handler attribute', sample };
      if (name === 'style') return { what: 'style attribute', sample };
      if (['href', 'src', 'srcset', 'action', 'formaction', 'xlink:href', 'poster', 'background']
          .includes(name)) return { what: 'unsafe URL (such as javascript:)', sample };
      return { what: `${name} attribute`, sample };
    }
    return null;
  };
  for (const entry of DOMPurify.removed) {
    const found = describe(entry);
    if (found) out.sanitized.push({ what: found.what, sample: found.sample.trim().slice(0, 100) });
  }

  const article = document.getElementById('readme');
  article.innerHTML = purified;

  // 2. Heading ids with GitHub's slug rules (github-slugger).
  const occurrences = Object.create(null);
  const unique = (base) => {
    let result = base;
    while (result in occurrences) { occurrences[base]++; result = base + '-' + occurrences[base]; }
    occurrences[result] = 0;
    return result;
  };
  for (const h of article.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const text = h.textContent.trim();
    const slug = unique(text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-'));
    if (!h.id) h.id = slug;
    out.headings.push({ level: Number(h.tagName[1]), text, slug });
  }

  // 3. Task lists, styled like GitHub.
  for (const cb of article.querySelectorAll('li input[type=checkbox]')) {
    cb.classList.add('task-list-item-checkbox');
    const li = cb.closest('li');
    li.classList.add('task-list-item');
    if (li.parentElement) li.parentElement.classList.add('contains-task-list');
  }

  // 4. GitHub alerts: a blockquote whose first line is [!TYPE].
  const icon = '<svg class="octicon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" ' +
    'style="margin-right:8px"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
    '<rect x="7.25" y="7" width="1.5" height="4.5" rx=".75"/><circle cx="8" cy="5" r="1"/></svg>';
  for (const bq of article.querySelectorAll('blockquote')) {
    const p = bq.firstElementChild;
    if (!p || p.tagName !== 'P' || !p.firstChild || p.firstChild.nodeType !== Node.TEXT_NODE) continue;
    const m = p.firstChild.textContent.match(/^\s*\[!([A-Za-z]+)\]\s*(\n|$)/);
    if (!m) continue;
    const type = m[1].toUpperCase();
    out.alerts.push({ type: m[1], known: knownAlerts.includes(type) });
    if (!knownAlerts.includes(type)) continue;
    p.firstChild.textContent = p.firstChild.textContent.slice(m[0].length);
    if (!p.textContent.trim() && !p.querySelector('img')) p.remove();
    const box = document.createElement('div');
    box.className = `markdown-alert markdown-alert-${type.toLowerCase()}`;
    const title = document.createElement('p');
    title.className = 'markdown-alert-title';
    title.innerHTML = icon + type[0] + type.slice(1).toLowerCase();
    box.append(title, ...bq.childNodes);
    bq.replaceWith(box);
  }

  // 5. Mermaid: render each diagram on its own to get its exact error.
  mermaid.initialize({ startOnLoad: false, theme: mermaidTheme, securityLevel: 'strict',
                       suppressErrorRendering: true });
  const blocks = [...article.querySelectorAll('pre > code.language-mermaid')];
  for (let i = 0; i < blocks.length; i++) {
    const code = blocks[i].textContent;
    const holder = document.createElement('div');
    holder.className = 'mermaid-diagram';
    holder.dataset.index = String(i);
    blocks[i].parentElement.replaceWith(holder);
    const d = { index: i, firstLine: code.trim().split('\n')[0].trim(), ok: false };
    const id = `readme-check-mermaid-${i}`;
    try {
      const { svg } = await mermaid.render(id, code);
      holder.innerHTML = svg;
      d.ok = true;
    } catch (e) {
      d.error = String((e && (e.message || e.str)) || e).trim();
      holder.classList.add('mermaid-error');
      holder.textContent = 'Mermaid error: ' + d.error;
      for (const stray of document.querySelectorAll(`#${id}, #d${id}`)) stray.remove();
    }
    out.diagrams.push(d);
  }

  // 6. Images: load everything (no lazy loading), then record what loaded.
  const imgs = [...article.querySelectorAll('img')];
  imgs.forEach(img => { img.loading = 'eager'; });
  const pending = imgs.filter(img => !img.complete).map(img => new Promise(r => {
    img.addEventListener('load', r, { once: true });
    img.addEventListener('error', r, { once: true });
  }));
  await Promise.race([Promise.all(pending), new Promise(r => setTimeout(r, imageTimeoutMs))]);
  // 7. Measure with every <details> open (closed ones have no layout), then restore.
  const closed = [...article.querySelectorAll('details:not([open])')];
  closed.forEach(el => { el.open = true; });
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (const d of out.diagrams) {
    if (!d.ok) continue;
    const svg = article.querySelector(`.mermaid-diagram[data-index="${d.index}"] svg`);
    if (!svg) { d.ok = false; d.error = 'Mermaid returned no SVG'; continue; }
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const box = svg.getBoundingClientRect();
    if (!box.width) { d.unmeasured = true; continue; }
    const naturalWidth = vb && vb.width ? vb.width : box.width;
    const naturalHeight = vb && vb.height ? vb.height : box.height;
    const label = svg.querySelector('.nodeLabel, .edgeLabel span, foreignObject div, text');
    const fontPx = (label && parseFloat(getComputedStyle(label).fontSize)) || 16;
    const scale = Math.min(1, box.width / naturalWidth);
    Object.assign(d, {
      naturalWidth: Math.round(naturalWidth), naturalHeight: Math.round(naturalHeight),
      renderedWidth: Math.round(box.width), renderedHeight: Math.round(box.height),
      scale: Math.round(scale * 1000) / 1000, fontPx,
      effectivePx: Math.round(fontPx * scale * 10) / 10,
    });
  }

  out.images = imgs.map(img => ({
    src: img.getAttribute('src') || '', url: img.currentSrc || img.src,
    alt: img.getAttribute('alt'), ok: img.complete && img.naturalWidth > 0,
    width: img.naturalWidth, height: img.naturalHeight,
  }));
  out.sources = [...article.querySelectorAll('source[srcset]')].map(s => s.getAttribute('srcset'));
  out.links = [...article.querySelectorAll('a[href]')].map(a => ({
    href: a.getAttribute('href'), text: a.textContent.trim().slice(0, 60) }));
  out.ids = [...article.querySelectorAll('[id]')].map(e => e.id)
    .concat([...article.querySelectorAll('a[name]')].map(a => a.getAttribute('name')));
  for (const el of article.querySelectorAll('pre, table')) {
    if (el.scrollWidth > el.clientWidth + 2) {
      out.overflow.push({ tag: el.tagName.toLowerCase(), width: el.scrollWidth,
                          visible: el.clientWidth,
                          text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 50) });
    }
  }
  closed.forEach(el => { el.open = false; });
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  out.contentWidth = Math.round(parseFloat(getComputedStyle(article).width));
  out.pageHeight = document.documentElement.scrollHeight;

  // 8. The first screen, as a reader sees it (every <details> closed again).
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const onFirst = (el) => shown(el) && el.getBoundingClientRect().top + window.scrollY < firstScreenPx;
  const linkOnly = (li) => {
    const a = li.querySelector('a[href^="#"]');
    return a && a.textContent.trim() === li.textContent.trim();
  };
  out.firstScreen = {
    height: firstScreenPx,
    pictures: imgs.filter(img => onFirst(img) &&
      img.getBoundingClientRect().width >= 0.4 * out.contentWidth).length,
    diagrams: [...article.querySelectorAll('.mermaid-diagram')].filter(onFirst).length,
    linkLists: [...article.querySelectorAll('ul, ol')].filter(onFirst).map(list =>
      [...list.children].filter(li => li.tagName === 'LI')).filter(items =>
      items.length >= 6 && items.every(linkOnly)).map(items => items.length),
  };
  return out;
}
"""

# Word counts of a Markdown text, parsed in an inert document (nothing loads).
STATS_JS = r"""
({ sources, purifyConfig }) => {
  const parser = window.marked.Marked ? new window.marked.Marked({ gfm: true, breaks: false })
                                      : window.marked;
  const doc = document.implementation.createHTMLDocument('');
  const count = (root) => {
    const parts = [];
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) parts.push(walker.currentNode.nodeValue);
    return parts.join(' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  };
  return sources.map(md => {
    const box = doc.createElement('div');
    box.innerHTML = window.DOMPurify.sanitize(parser.parse(md), purifyConfig);
    box.querySelectorAll('script, style, template, iframe, pre').forEach(el => el.remove());
    const details = box.querySelectorAll('details').length;
    const closed = [...box.querySelectorAll('details:not([open])')];
    const total = count(box);
    for (const d of closed) {
      const summary = [...d.children].find(c => c.tagName === 'SUMMARY');
      [...d.childNodes].forEach(n => { if (n !== summary) n.remove(); });
    }
    return { wordsTotal: total, wordsVisible: count(box), details, closedDetails: closed.length };
  });
}
"""

FENCE_RE = re.compile(r"^(?P<indent>\s*)(?P<fence>`{3,}|~{3,})(?P<info>.*)$")
ALERT_LINE_RE = re.compile(r"^\s*(?:>\s*)+\[!(?P<type>[A-Za-z]+)\](?P<rest>.*)$")
EMPTY_HEADER_RE = re.compile(r"^\s*\|(?:\s*\|)+\s*$")
DELIMITER_RE = re.compile(r"^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$")


def _utf8_console() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass


def log(message: str = "") -> None:
    print(message, file=sys.stderr)


# ---------------------------------------------------------------- Markdown scan

class MarkdownScan:
    """Line-level facts about the Markdown source, ignoring fenced code."""

    def __init__(self, text: str):
        self.lines = text.splitlines()
        self.mermaid_lines: list[int] = []
        self.outside: list[tuple[int, str]] = []
        fence = None
        for number, line in enumerate(self.lines, 1):
            m = FENCE_RE.match(line)
            if fence is None:
                if m and not (m.group("fence")[0] == "`" and "`" in m.group("info")):
                    fence = (m.group("fence")[0], len(m.group("fence")))
                    info = m.group("info").strip().split()
                    if info and info[0].lower() == "mermaid":
                        self.mermaid_lines.append(number)
                else:
                    self.outside.append((number, line))
            elif (m and m.group("fence")[0] == fence[0] and len(m.group("fence")) >= fence[1]
                  and not m.group("info").strip()):
                fence = None

    def find_line(self, needle: str) -> int | None:
        if not needle:
            return None
        for number, line in self.outside:
            if needle in line:
                return number
        return None

    def find_url_line(self, url: str) -> int | None:
        """Line where a link or image URL is written: ](url, ="url" or <url>."""
        for pattern in (f"]({url})", f'](<{url}>)', f'](<{url}> "', f']({url} "',
                        f'="{url}"', f"='{url}'", f"<{url}>"):
            line = self.find_line(pattern)
            if line:
                return line
        return self.find_line(url)

    def alert_lines(self) -> list[tuple[int, str, str]]:
        found = []
        for number, line in self.outside:
            m = ALERT_LINE_RE.match(line)
            if m:
                found.append((number, m.group("type"), m.group("rest").strip()))
        return found

    def empty_table_headers(self) -> list[int]:
        """Lines of Markdown tables whose header row is empty, such as | | |."""
        found = []
        for (number, line), (next_number, after) in zip(self.outside, self.outside[1:]):
            if (next_number == number + 1 and EMPTY_HEADER_RE.match(line)
                    and DELIMITER_RE.match(after)):
                found.append(number)
        return found


# ---------------------------------------------------------------- repo files

class RepoFiles:
    """Case-sensitive lookups under the repo root, like GitHub."""

    def __init__(self, root: Path):
        self.root = root
        self._listing: dict[Path, list[str] | None] = {}

    def _names(self, folder: Path) -> list[str] | None:
        if folder not in self._listing:
            try:
                self._listing[folder] = os.listdir(folder)
            except OSError:
                self._listing[folder] = None
        return self._listing[folder]

    def lookup(self, rel: str) -> tuple[str, str | None]:
        """Return ("ok"|"case"|"missing"|"outside", suggestion)."""
        parts = [p for p in PurePosixPath(rel).parts if p not in ("", ".", "/")]
        if any(p == ".." for p in parts):
            return "outside", None
        current = self.root
        fixed: list[str] = []
        case_differs = False
        for part in parts:
            names = self._names(current)
            if names is None:
                return "missing", None
            if part not in names:
                lower = {n.lower(): n for n in names}
                if part.lower() not in lower:
                    return "missing", None
                part = lower[part.lower()]
                case_differs = True
            fixed.append(part)
            current = current / part
        if self.inside("/".join(fixed)) is None:  # a symlink that leads out of the repo
            return "outside", None
        if case_differs:
            return "case", "/".join(fixed)
        return "ok", None

    def inside(self, rel: str) -> Path | None:
        """The real path of rel, or None if it resolves (through symlinks) outside the root."""
        try:
            real = (self.root / rel).resolve()
            real.relative_to(self.root.resolve())
        except (OSError, ValueError, RuntimeError):
            return None
        return real


def _git(root: Path, *args: str) -> str | None:
    """Run a read-only git command in root; None if git is missing or it fails."""
    env = {**os.environ, "GIT_OPTIONAL_LOCKS": "0"}  # git status must not touch the index
    try:
        done = subprocess.run(["git", "-C", str(root), *args], capture_output=True,
                              env=env, timeout=60, check=False)
    except (OSError, subprocess.SubprocessError):
        return None
    if done.returncode != 0:
        return None
    return done.stdout.decode("utf-8", errors="replace")


def split_by_git(root: Path, rels) -> tuple[set[str], set[str]] | None:
    """Split paths relative to root into (new or changed in the working tree,
    committed and unchanged). None when git is unavailable or root is not in a repo."""
    prefix = _git(root, "rev-parse", "--show-prefix")
    if prefix is None:
        return None
    prefix = prefix.strip()
    tracked = _git(root, "ls-files", "-z", "--full-name")
    status = _git(root, "status", "--porcelain", "-z", "--untracked-files=no")
    if tracked is None or status is None:
        return None
    tracked_paths = set(filter(None, tracked.split("\0")))
    changed: set[str] = set()
    fields = status.split("\0")
    i = 0
    while i < len(fields):  # "XY path", and a rename or copy is followed by its old path
        entry = fields[i]
        i += 1
        if len(entry) > 3:
            changed.add(entry[3:])
            if "R" in entry[:2] or "C" in entry[:2]:
                i += 1
    new: set[str] = set()
    committed: set[str] = set()
    for rel in rels:
        full = prefix + rel
        (committed if full in tracked_paths and full not in changed else new).add(rel)
    return new, committed


def _size(n: int) -> str:
    return f"{n / (1024 * 1024):.1f} MB" if n >= 1024 * 1024 else f"{n / 1024:.0f} KB"


def resolve_local(raw: str, readme_dir: str) -> tuple[str | None, str, bool]:
    """Map a link/src attribute to (repo-relative path or None if external, fragment, escapes).

    readme_dir is the README's folder relative to the repo root ("" for the root).
    """
    raw = raw.strip()
    if not raw or raw.startswith("//"):
        return None, "", False
    parsed = urlparse(raw)
    if parsed.scheme or parsed.netloc:
        return None, "", False
    path = unquote(parsed.path)
    fragment = unquote(parsed.fragment)
    if not path:
        return "", fragment, False
    if path.startswith("/"):
        joined = posixpath.normpath(path.lstrip("/") or ".")
    else:
        joined = posixpath.normpath(posixpath.join(readme_dir or ".", path))
    escapes = joined == ".." or joined.startswith("../")
    return ("" if joined == "." else joined), fragment, escapes


# ---------------------------------------------------------------- browser

def serve_route(route, repo: RepoFiles, page_path: str, pages: dict) -> None:
    """Serve the render page and the README's images or videos; 404 for anything else."""
    def not_found():
        route.fulfill(status=404, body="not found", headers={"content-type": "text/plain"})

    url = urlparse(route.request.url)
    path = unquote(url.path).lstrip("/")
    if path == page_path:
        route.fulfill(status=200, body=pages["html"], headers={"content-type": "text/html; charset=utf-8"})
        return
    ctype = MEDIA_TYPES.get(PurePosixPath(path).suffix.lower())
    if ctype is None or ".git" in PurePosixPath(path).parts:
        not_found()
        return
    status, _ = repo.lookup(path)
    target = repo.inside(path)
    if status != "ok" or target is None or not target.is_file():
        not_found()
        return
    try:
        body = target.read_bytes()
    except OSError:
        not_found()
        return
    route.fulfill(status=200, body=body, headers={"content-type": ctype,
                                                   "content-security-policy": FILE_CSP,
                                                   "x-content-type-options": "nosniff"})


def route_request(route, repo: RepoFiles, page_path: str, pages: dict, blocked: list) -> None:
    """Every request the page makes passes here: the fake origin is served from
    memory and disk, the pinned CDN files go out, and everything else is aborted
    and recorded."""
    url = route.request.url
    if url == ORIGIN or url.startswith(ORIGIN + "/"):
        serve_route(route, repo, page_path, pages)
    elif url in CDN_URLS:
        route.continue_()
    else:
        if url not in blocked:
            blocked.append(url)
        route.abort("blockedbyclient")


def render_theme(browser, theme: str, html: str, args, repo: RepoFiles, page_path: str,
                 out_dir: Path, stem: str, text_sources: list[str] | None = None) -> dict:
    viewport_width = args.width + 2 * 32 + 2 * 24 + 2
    context = browser.new_context(viewport={"width": viewport_width, "height": 900},
                                  device_scale_factor=1, color_scheme=theme,
                                  reduced_motion="reduce")
    page_errors: list[str] = []
    try:
        pages = {"html": html}
        blocked: list[str] = []
        context.route("**/*", lambda route: route_request(route, repo, page_path, pages, blocked))
        page = context.new_page()
        page.on("pageerror", lambda exc: page_errors.append(str(exc).splitlines()[0]))
        page.goto(f"{ORIGIN}/{page_path}", wait_until="load", timeout=args.timeout * 1000)
        result = page.evaluate(RENDER_JS, {"mermaidTheme": THEMES[theme]["mermaid"],
                                           "knownAlerts": list(KNOWN_ALERTS),
                                           "imageTimeoutMs": args.timeout * 1000,
                                           "firstScreenPx": args.first_screen_height,
                                           "purifyConfig": PURIFY_CONFIG})
        result["pageErrors"] = page_errors
        result["blocked"] = blocked
        if result.get("fatal"):
            return result
        if text_sources:
            result["textStats"] = page.evaluate(STATS_JS, {"sources": text_sources,
                                                           "purifyConfig": PURIFY_CONFIG})
        shots = {"page": str(out_dir / f"{stem}-{theme}.png"),
                 "first_screen": str(out_dir / f"first-screen-{theme}.png"),
                 "diagrams": [], "slices": []}
        page.screenshot(path=shots["page"], full_page=True)
        page.screenshot(path=shots["first_screen"], full_page=True,
                        clip={"x": 0, "y": 0, "width": viewport_width,
                              "height": min(args.first_screen_height, result["pageHeight"])})
        if args.slice_height > 0:
            height = result["pageHeight"]
            for n, top in enumerate(range(0, height, args.slice_height), 1):
                clip = {"x": 0, "y": top, "width": viewport_width,
                        "height": min(args.slice_height, height - top)}
                part = out_dir / f"{stem}-{theme}-part{n:02d}.png"
                page.screenshot(path=str(part), clip=clip, full_page=True)
                shots["slices"].append(str(part))
        # Diagram crops last: open every <details> so diagrams inside them are visible.
        page.evaluate("() => document.querySelectorAll('details').forEach(d => { d.open = true; })")
        for d in result["diagrams"]:
            crop = out_dir / f"{stem}-{theme}-diagram-{d['index'] + 1}.png"
            page.locator(f".mermaid-diagram[data-index=\"{d['index']}\"]").screenshot(path=str(crop))
            shots["diagrams"].append(str(crop))
        result["screenshots"] = shots
        return result
    finally:
        context.close()


# ---------------------------------------------------------------- checks

def check(results: dict, scan: MarkdownScan, repo: RepoFiles, readme_rel: str,
          readme_dir: str, min_px: float,
          limits: dict | None = None) -> tuple[list[dict], list[dict], list[dict], dict]:
    limits = {"max_words": 2500, "max_lines": 500, "baseline_lines": None, **(limits or {})}
    errors: list[dict] = []
    warnings: list[dict] = []
    notes: list[dict] = []

    def err(kind, message, line=None):
        errors.append({"kind": kind, "message": message, "line": line})

    def warn(kind, message, line=None):
        warnings.append({"kind": kind, "message": message, "line": line})

    def note(kind, message, line=None):
        notes.append({"kind": kind, "message": message, "line": line})

    base = next(iter(results.values()))

    # Diagrams (syntax errors are the same in both themes; report once).
    diagrams = []
    for d in base["diagrams"]:
        line = scan.mermaid_lines[d["index"]] if len(scan.mermaid_lines) == len(base["diagrams"]) else None
        label = f"diagram {d['index'] + 1} ({d['firstLine'][:40]})"
        entry = {"index": d["index"] + 1, "line": line, "first_line": d["firstLine"], "ok": d["ok"]}
        if not d["ok"]:
            entry["error"] = d.get("error")
            err("mermaid", f"{label} does not draw: {d.get('error', '')[:600]}", line)
        elif d.get("unmeasured"):
            warn("diagram-width", f"{label} could not be measured (it takes no space on the "
                 "page); check its size by eye.", line)
        else:
            entry.update(natural_width=d["naturalWidth"], rendered_width=d["renderedWidth"],
                         rendered_height=d["renderedHeight"], effective_text_px=d["effectivePx"])
            if d["effectivePx"] < min_px:
                err("diagram-width",
                    f"{label} is {d['naturalWidth']}px wide but the column is "
                    f"{base['contentWidth']}px, so its text shrinks to {d['effectivePx']}px "
                    f"(minimum {min_px:g}px). Use TB, fewer nodes per row, shorter labels, "
                    "or group steps into subgraphs.", line)
            elif d["effectivePx"] < min_px + 2:
                warn("diagram-width", f"{label}: text renders at {d['effectivePx']}px; "
                     "readable, but close to the limit.", line)
            if d["renderedHeight"] > 1400:
                warn("diagram-height", f"{label} is {d['renderedHeight']}px tall; "
                     "consider splitting it.", line)
        diagrams.append(entry)

    # Images, in every theme (a <picture> can pick a different file per theme).
    local_bytes: dict[str, int] = {}
    seen_broken = set()
    remote_images: dict[str, tuple[str, int | None]] = {}
    image_count = len(base["images"])
    for theme, res in results.items():
        for img in res["images"]:
            rel, _, escapes = resolve_local(img["src"], readme_dir)
            url = img["url"]
            is_local = url.startswith(ORIGIN + "/")
            if is_local:
                rel = unquote(urlparse(url).path).lstrip("/")
            line = scan.find_url_line(img["src"])
            if img["ok"]:
                if is_local and rel and (repo.root / rel).is_file():
                    local_bytes[rel] = (repo.root / rel).stat().st_size
                continue
            key = (url, is_local)
            if key in seen_broken:
                continue
            seen_broken.add(key)
            if is_local:
                status, fix = repo.lookup(rel)
                if status == "case":
                    reason = f"wrong letter case; the file is {fix} (GitHub paths are case-sensitive)"
                elif status == "outside":
                    reason = "it leads outside the repository"
                elif status == "ok" and PurePosixPath(rel).suffix.lower() not in MEDIA_TYPES:
                    reason = ("not an image type this check serves ("
                              + ", ".join(t.lstrip(".") for t in MEDIA_TYPES) + ")")
                elif status == "ok":
                    reason = "the file exists but is not a readable image"
                else:
                    reason = "file not found"
                err("image", f"image {img['src']!r} does not load ({theme}): {reason}", line)
            elif url.startswith(("http:", "https:")):
                remote_images.setdefault(url, (img["src"], line))
            else:
                warn("image", f"image {img['src'][:100]!r} did not load ({theme})", line)
    if remote_images:
        listed = ", ".join(repr(src[:80]) for src, _ in list(remote_images.values())[:5])
        more = f" and {len(remote_images) - 5} more" if len(remote_images) > 5 else ""
        warn("remote-image", f"{len(remote_images)} remote image(s) not checked: {listed}{more}. "
             "The check lets no network through except its pinned CDN files. GitHub shows "
             "remote images through its own image proxy; open the URLs to confirm they work.",
             next(iter(remote_images.values()))[1])
    for img in base["images"]:
        if not (img.get("alt") or "").strip():
            warn("alt-text", f"image {img['src'][:80]!r} has no alt text", scan.find_url_line(img["src"]))

    # <source srcset> files (light/dark logo variants).
    for srcset in base["sources"]:
        for candidate in srcset.split(","):
            src = candidate.strip().split(" ")[0]
            rel, _, escapes = resolve_local(src, readme_dir)
            if rel is None:
                continue
            status, fix = repo.lookup(rel)
            if escapes or status not in ("ok",):
                hint = f" (did you mean {fix}?)" if fix else ""
                err("image", f"<source srcset> file {src!r} not found{hint}", scan.find_url_line(src))
            elif (repo.root / rel).is_file():
                local_bytes[rel] = (repo.root / rel).stat().st_size

    # Links.
    targets = set(base["ids"])
    slugs = [h["slug"] for h in base["headings"]]
    anchors_checked = relative_checked = external = 0
    checked_hrefs = set()
    for link in base["links"]:
        href = link["href"]
        if href in checked_hrefs:
            continue
        checked_hrefs.add(href)
        line = scan.find_url_line(href)
        rel, fragment, escapes = resolve_local(href, readme_dir)
        if rel is None:
            if href.startswith(("http:", "https:", "//")):
                external += 1
            continue
        if escapes:
            err("link", f"link {href!r} points outside the repository", line)
            continue
        same_page = rel in ("", readme_rel)
        if not same_page:
            relative_checked += 1
            status, fix = repo.lookup(rel)
            if status == "case":
                err("link", f"link {href!r}: wrong letter case, the path is {fix} "
                    "(GitHub paths are case-sensitive)", line)
            elif status == "outside":
                err("link", f"link {href!r}: {rel} leads outside the repository (a link or "
                    "junction to somewhere else)", line)
            elif status != "ok":
                err("link", f"link {href!r}: {rel} does not exist in the repository", line)
            continue
        if fragment and fragment != "top":
            anchors_checked += 1
            if fragment not in targets:
                close = difflib.get_close_matches(fragment, slugs, n=1)
                hint = f" Did you mean #{close[0]}?" if close else ""
                err("anchor", f"link {href!r} matches no heading or id.{hint}", line)

    # Alerts (from the source, so line numbers are exact).
    for line, kind, rest in scan.alert_lines():
        if kind.upper() not in KNOWN_ALERTS:
            err("alert", f"[!{kind}] is not a GitHub alert type, so it shows as plain text. "
                f"Use one of {', '.join(KNOWN_ALERTS)}.", line)
        elif rest:
            warn("alert", f"[!{kind}] should be alone on its line; put the text on the next "
                 "line, or GitHub shows a plain quote.", line)

    # Things GitHub strips, wide blocks, page errors.
    seen = set()
    for item in base["sanitized"]:
        key = (item["what"], item["sample"])
        if key not in seen:
            seen.add(key)
            hint = (" Use width/height/align attributes instead of style."
                    if item["what"].startswith("style") else "")
            warn("stripped", f"GitHub removes this {item['what']}: {item['sample']!r}.{hint}",
                 scan.find_line(item["sample"][:40]))
    for block in base["overflow"]:
        warn("overflow", f"a {block['tag']} is {block['width']}px wide in a "
             f"{block['visible']}px column, so readers scroll sideways: {block['text']!r}")
    seen_blocked = set(remote_images)
    for theme, res in results.items():
        for url in res.get("blocked", []):
            if url in seen_blocked:
                continue
            seen_blocked.add(url)
            warn("blocked", f"blocked a request to {url[:120]!r} ({theme}), so it was not "
                 "checked: the check lets no network through except its pinned CDN files.")
    for theme, res in results.items():
        for message in res.get("pageErrors", []):
            warn("script", f"page error while rendering ({theme}): {message}")

    # Image weight: only what this change adds counts against the budget.
    total_bytes = sum(local_bytes.values())
    shrink = "WebP, 1600px wide desktop shots, ~560px phone shots"
    split = split_by_git(repo.root, local_bytes) if local_bytes else (set(), set())
    new_bytes = committed_bytes = None
    if split is not None:
        new_bytes = sum(local_bytes[rel] for rel in split[0])
        committed_bytes = sum(local_bytes[rel] for rel in split[1])
        if new_bytes > WEIGHT_BUDGET:
            warn("weight", f"images new or changed in the working tree total {_size(new_bytes)}; "
                 f"aim for under about 1 MB ({shrink}).")
        if committed_bytes > COMMITTED_WEIGHT_LIMIT:
            warn("weight", f"images already committed total {_size(committed_bytes)}, which is "
                 "heavy to load. Consider WebP versions (to_webp.py) under new names, and keep "
                 "the originals unless the user wants them removed.")
        elif committed_bytes > WEIGHT_BUDGET:
            note("weight", f"images already committed and unchanged add {_size(committed_bytes)}; "
                 "not counted against the ~1 MB budget, since this change does not add them.")
    elif total_bytes > WEIGHT_BUDGET:
        warn("weight", f"local images total {_size(total_bytes)}; aim for under about 1 MB "
             f"({shrink}). Git could not tell new images from committed ones.")

    for line in scan.empty_table_headers():
        warn("table-header", "this table's header row is empty, which GitHub draws as a blank "
             "grey band. Give it real header cells, such as | Topic | Detail |.", line)

    # The first screen.
    first = base.get("firstScreen") or {}
    if first and not first.get("pictures") and not first.get("diagrams"):
        warn("first-screen", f"no screenshot or diagram starts in the top {first['height']}px, "
             "only text. Put the hero (a screenshot, or the diagram the user asked for) right "
             "under the header, then look at first-screen-light.png.")
    for items in first.get("linkLists", []):
        warn("first-screen", f"a vertical list of {items} section links takes up the first "
             "screen. Use one line of links separated by \" · \" (GitHub also has an outline "
             "button), or none.")

    # Length, measured the same way for the README and for the one it replaces.
    length = None
    text_stats = base.get("textStats")
    if text_stats:
        own, lines = text_stats[0], len(scan.lines)
        visible, total = own["wordsVisible"], own["wordsTotal"]
        length = {"lines": lines, "words_visible": visible, "words_total": total,
                  "details_blocks": own["details"], "closed_details": own["closedDetails"],
                  "guide": {"max_lines": limits["max_lines"],
                            "max_visible_words": limits["max_words"]}}
        if visible > limits["max_words"]:
            warn("length", f"{visible:,} words are visible without opening anything (guide: "
                 f"under about {limits['max_words']:,}). Move pure reference material "
                 "(per-component detail, option tables, long procedures, logs) into linked "
                 "docs, and keep each fact in one place.")
        if lines > limits["max_lines"]:
            warn("length", f"the README is {lines:,} lines long (guide: under about "
                 f"{limits['max_lines']:,}).")
        hidden = total - visible
        if hidden > visible and hidden > 1000:
            warn("length", f"{hidden:,} words are folded into closed <details>, more than the "
                 f"{visible:,} that are visible. Folded reference material usually belongs in a "
                 "linked doc, and a <details> block should not repeat a table above it.")
        if limits["baseline_lines"] is not None and len(text_stats) > 1:
            old = text_stats[1]
            length["baseline"] = {"lines": limits["baseline_lines"],
                                  "words_visible": old["wordsVisible"],
                                  "words_total": old["wordsTotal"],
                                  "details_blocks": old["details"]}
            old_was_long = (old["wordsVisible"] > limits["max_words"]
                            or limits["baseline_lines"] > limits["max_lines"])
            grew = total > old["wordsTotal"] * 1.1 or lines > limits["baseline_lines"] * 1.1
            if old_was_long and grew:
                warn("length", f"the README grew from {limits['baseline_lines']:,} lines and "
                     f"{old['wordsTotal']:,} words to {lines:,} lines and {total:,} words, "
                     "although the one it replaces was already long. A restructure should "
                     "shrink it: look for facts stated twice and move reference material out.")

    stats = {
        "diagrams": diagrams,
        "images": {"count": image_count,
                   "broken": sum(1 for e in errors if e["kind"] == "image"),
                   "remote_not_checked": len(remote_images),
                   "local_files": len(local_bytes), "local_bytes": total_bytes,
                   "new_or_changed_bytes": new_bytes, "committed_bytes": committed_bytes},
        "links": {"anchors_checked": anchors_checked, "relative_checked": relative_checked,
                  "external_not_checked": external},
        "headings": len(base["headings"]),
        "content_width": base["contentWidth"],
        "length": length,
        "first_screen": first or None,
    }
    return errors, warnings, notes, stats


def find_repo_root(readme: Path) -> Path:
    for folder in [readme.parent, *readme.parent.parents]:
        if (folder / ".git").exists():
            return folder
    return readme.parent


def is_inside(child: Path, parent: Path) -> bool:
    try:
        child.resolve().relative_to(parent.resolve())
        return True
    except ValueError:
        return False


def main(argv: list[str] | None = None) -> int:
    _utf8_console()
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("readme", type=Path, help="the README file, e.g. README.md")
    parser.add_argument("--repo-root", type=Path,
                        help="repository root used for links and images "
                             "(default: the nearest folder above the README with .git)")
    parser.add_argument("--out", type=Path,
                        help="folder for screenshots (default: a new temp folder outside the repo)")
    parser.add_argument("--width", type=int, default=830,
                        help="content column width in px (default 830, GitHub's repo home page)")
    parser.add_argument("--theme", choices=("both", "light", "dark"), default="both",
                        help="which colour schemes to render (default both)")
    parser.add_argument("--min-text-px", type=float, default=11.0,
                        help="error when diagram text renders smaller than this (default 11)")
    parser.add_argument("--slice-height", type=int, default=1600,
                        help="also save the page in slices this tall, for reading "
                             "(default 1600; 0 turns it off)")
    parser.add_argument("--timeout", type=int, default=30,
                        help="seconds to wait for the page, CDN files and images (default 30)")
    parser.add_argument("--first-screen-height", type=int, default=1000,
                        help="height in px of the first-screen screenshots and checks "
                             "(default 1000)")
    parser.add_argument("--max-words", type=int, default=2500,
                        help="warn when more words than this are visible without opening "
                             "anything (default 2500)")
    parser.add_argument("--max-lines", type=int, default=500,
                        help="warn when the README has more lines than this (default 500)")
    parser.add_argument("--baseline", type=Path,
                        help="the README being replaced (a copy saved before editing, anywhere "
                             "on disk), measured the same way for comparison")
    args = parser.parse_args(argv)

    readme = args.readme
    if not readme.is_file():
        log(f"Error: README not found: {readme}")
        return 2
    readme = readme.resolve()
    root = (args.repo_root.resolve() if args.repo_root else find_repo_root(readme))
    if not root.is_dir():
        log(f"Error: --repo-root is not a folder: {root}")
        return 2
    if not is_inside(readme, root):
        log(f"Error: {readme} is not inside the repo root {root}")
        return 2
    if args.width < 300:
        log("Error: --width must be at least 300")
        return 2

    readme_rel = readme.relative_to(root).as_posix()
    readme_dir = posixpath.dirname(readme_rel)
    page_path = posixpath.join(readme_dir, PAGE_NAME) if readme_dir else PAGE_NAME
    try:
        text = readme.read_text(encoding="utf-8-sig")
    except UnicodeDecodeError:
        log(f"Error: {readme} is not UTF-8 text")
        return 2
    if args.first_screen_height < 100:
        log("Error: --first-screen-height must be at least 100")
        return 2
    baseline_text = None
    if args.baseline:
        try:
            baseline_text = args.baseline.read_text(encoding="utf-8-sig")
        except (OSError, UnicodeDecodeError) as exc:
            log(f"Error: cannot read --baseline {args.baseline}: {exc}")
            return 2
    text_sources = [text] + ([baseline_text] if baseline_text is not None else [])

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        log(f"Error: Playwright is not installed in this Python ({sys.executable}).\n"
            "Use a Python that has it, or create a venv outside the repo and run:\n"
            "  python -m pip install playwright\n  python -m playwright install chromium")
        return 2

    out_dir = args.out.resolve() if args.out else Path(tempfile.mkdtemp(prefix="readme-check-"))
    out_dir.mkdir(parents=True, exist_ok=True)
    if is_inside(out_dir, root):
        log(f"Note: screenshots are going inside the repository ({out_dir}); delete them "
            "afterwards, or use a folder outside the repo.")

    source_json = json.dumps(text).replace("</", "<\\/")
    themes = ["light", "dark"] if args.theme == "both" else [args.theme]
    stem = Path(readme_rel).stem.lower() or "readme"
    repo = RepoFiles(root)
    scan = MarkdownScan(text)
    results: dict[str, dict] = {}
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch()
        except Exception as exc:
            if "Executable doesn't exist" in str(exc) or "playwright install" in str(exc):
                log("Error: Chromium for Playwright is not installed. Run:\n"
                    f"  \"{sys.executable}\" -m playwright install chromium")
                return 2
            raise
        try:
            for theme in themes:
                css = CSS_URL.format(theme=theme)
                html = PAGE_TEMPLATE.format(
                    csp=page_csp(), css=css, css_sri=SRI[css], bg=THEMES[theme]["bg"],
                    border=THEMES[theme]["border"], width=args.width,
                    purify=DOMPURIFY_URL, purify_sri=SRI[DOMPURIFY_URL],
                    marked=MARKED_URL, marked_sri=SRI[MARKED_URL],
                    mermaid=MERMAID_URL, mermaid_sri=SRI[MERMAID_URL], source=source_json)
                result = render_theme(browser, theme, html, args, repo, page_path, out_dir, stem,
                                      text_sources if not results else None)
                if result.get("fatal"):
                    log(f"Error: {result['fatal']}")
                    return 2
                results[theme] = result
        finally:
            browser.close()

    limits = {"max_words": args.max_words, "max_lines": args.max_lines,
              "baseline_lines": (len(baseline_text.splitlines())
                                 if baseline_text is not None else None)}
    errors, warnings, notes, stats = check(results, scan, repo, readme_rel, readme_dir,
                                           args.min_text_px, limits)

    # Human-readable report (stderr).
    images = stats["images"]
    if images["new_or_changed_bytes"] is None:
        weight = f"{_size(images['local_bytes'])} local"
    else:
        weight = (f"{_size(images['new_or_changed_bytes'])} new or changed, "
                  f"{_size(images['committed_bytes'])} already committed")
    log(f"README check: {readme_rel} in {root}")
    log(f"  column {stats['content_width']}px, {stats['headings']} headings, "
        f"{len(stats['diagrams'])} diagrams, {images['count']} images ({weight}), "
        f"{stats['links']['anchors_checked']} anchors and {stats['links']['relative_checked']} "
        f"relative links checked, {stats['links']['external_not_checked']} external links not checked")
    length = stats.get("length")
    if length:
        log(f"  length: {length['lines']:,} lines, {length['words_visible']:,} words visible "
            f"({length['words_total']:,} in total), {length['details_blocks']} <details> blocks")
        old = length.get("baseline")
        if old:
            log(f"  replaces: {old['lines']:,} lines, {old['words_visible']:,} words visible "
                f"({old['words_total']:,} in total), {old['details_blocks']} <details> blocks")
    for d in stats["diagrams"]:
        where = f"line {d['line']}" if d["line"] else "line ?"
        if d["ok"] and "natural_width" in d:
            log(f"  diagram {d['index']} ({where}, {d['first_line'][:30]}): "
                f"{d['natural_width']}px -> {d['rendered_width']}px, text {d['effective_text_px']}px")
        elif d["ok"]:
            log(f"  diagram {d['index']} ({where}, {d['first_line'][:30]}): draws, not measured")
        else:
            log(f"  diagram {d['index']} ({where}, {d['first_line'][:30]}): DOES NOT DRAW")
    for title, items in (("Errors", errors), ("Warnings", warnings), ("Notes", notes)):
        if items:
            log(f"{title} ({len(items)}):")
            for item in items:
                where = f" line {item['line']}:" if item["line"] else ""
                message = item["message"].replace("\n", "\n      ")
                log(f"  - [{item['kind']}]{where} {message}")
    log("Screenshots (open them and look):")
    for theme, res in results.items():
        log(f"  {res['screenshots']['first_screen']}")
    for theme, res in results.items():
        log(f"  {res['screenshots']['page']}")
    for theme, res in results.items():
        for crop in res["screenshots"]["diagrams"]:
            log(f"  {crop}")
    slices = [s for res in results.values() for s in res["screenshots"]["slices"]]
    if slices:
        log(f"  plus {len(slices)} page slices in {out_dir}")
    log(f"Result: {'PASS' if not errors else 'FAIL'} "
        f"({len(errors)} error(s), {len(warnings)} warning(s))")

    summary = {
        "readme": readme_rel, "repo_root": str(root), "ok": not errors,
        "errors": errors, "warnings": warnings, "notes": notes, **stats,
        "screenshots": {theme: res["screenshots"] for theme, res in results.items()},
        "out_dir": str(out_dir),
        "renderer": {"github-markdown-css": GITHUB_MARKDOWN_CSS, "marked": MARKED,
                     "mermaid": MERMAID, "dompurify": DOMPURIFY},
    }
    print(json.dumps(summary, indent=2, ensure_ascii=False))
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
