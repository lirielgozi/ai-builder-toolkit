# Screenshots for a README

Real screenshots answer "what does it look like" faster than any paragraph. This guide covers
finding a Python that can drive a browser, running the app, choosing and capturing shots,
converting them, keeping private data out, and what to do when there is no UI to capture.

## Contents

1. [Finding a Python with Playwright](#finding-a-python-with-playwright)
2. [Running the app](#running-the-app)
3. [Choosing the shots](#choosing-the-shots)
4. [The shot spec](#the-shot-spec)
5. [Capturing and converting](#capturing-and-converting)
6. [Checking each image](#checking-each-image)
7. [Privacy](#privacy)
8. [When there is no UI to capture](#when-there-is-no-ui-to-capture)
9. [Troubleshooting](#troubleshooting)

## Finding a Python with Playwright

`capture_screenshots.py` and `render_check.py` need Playwright for Python and its Chromium.
`to_webp.py` needs Pillow. They may live in different environments, which is fine.

1. **The default Python.** Check for Playwright with:

   ```bash
   python -c "import importlib.metadata as m; print(m.version('playwright'))"
   ```

   Use `python3` where `python` is not Python 3. Note that `playwright.__version__` does not
   exist; ask `importlib.metadata` as above. Check Pillow the same way with `'pillow'`.
2. **The repo's own environment.** Many projects with browser tests already have it:
   `.venv/bin/python` (macOS, Linux) or `.venv\Scripts\python.exe` (Windows), or `poetry run
   python`, `uv run python`, `pipenv run python`.
3. **A new venv outside the repo.** Tell the user first: Chromium is a download of about 150 MB,
   cached by Playwright for later runs. Put the venv in a scratch folder (the session's scratch
   or temp directory), never inside the repo:

   ```bash
   python -m venv <scratch>/readme-venv
   <scratch>/readme-venv/bin/python -m pip install playwright pillow      # Windows: Scripts\python.exe
   <scratch>/readme-venv/bin/python -m playwright install chromium
   ```

If Chromium is missing, the scripts print the exact install command for the Python that ran
them. If Pillow is missing from the Playwright environment, `capture_screenshots.py --webp-dir`
prints the `to_webp.py` command to run with any Python that has Pillow.

## Running the app

Run the project the way its README or scripts say, with demo or seed data.

- **Claude Code preview tools available:** add a configuration for the dev command to
  `.claude/launch.json` (create it if needed and tell the user, since it is a new file in their
  repo) and start it with `preview_start`. The preview pane is also handy for finding selectors
  and checking states by eye before capturing.
- **Otherwise:** start the dev command as a background process, wait until the port answers
  (poll it rather than sleeping a fixed time), capture, then stop the process.
- **A static site or build output:** serve the folder rather than opening files directly:
  `python -m http.server 8000 --directory dist`. `file://` URLs break `fetch`, ES modules and
  root-relative paths in most sites. `capture_screenshots.py` accepts `file://` or a folder path
  for pages that are truly self-contained.
- **Needs secrets, a backend or a toolchain you do not have:** try before declining. Real
  screenshots were asked for, and a few minutes of looking often finds a way that needs no real
  accounts. In rough order:
  1. the project's own demo, fixture, mock or offline mode (look for `DEMO`, `MOCK`, `FAKE`,
     `fixtures/`, `mocks/`, MSW handlers, seed scripts, a `--demo` flag);
  2. its own screenshot or visual-test script, or Storybook;
  3. a stub backend: a tiny local server that answers the frontend's API calls with fixture
     JSON, often built from the project's own test fixtures;
  4. a static build served from the build folder.

  Use a route only when it needs no real accounts, no paid services and no production data.
  Ask the user before downloading a large toolchain (a language runtime, an SDK, container
  images). If every route is blocked, do not guess: tell the user exactly what blocked it (for
  example "the dashboard needs the database container, and Docker is not available here") and
  the commands they can run to capture the shots, and leave the README honest about it.

## Choosing the shots

Start from the request. If the user named pages, or asked for "the main pages", each one is
covered; if they asked for **desktop and mobile**, each main page gets both, or the README says
in one line why one is missing (it needs a real account, it has no phone layout). A partial
answer that looks complete misleads.

Beyond that, four to nine images usually tell the story. Pick in this order:

1. **The hero:** the first screen a user sees, or the screen that best shows what the product
   does. This goes full width under the header, and only there: the tour does not repeat it.
2. **Main features:** two to four screens, one per feature the tagline promises.
3. **A stateful moment:** a dialog open, a cart with items, a form filled in with demo data, a
   validation message, a result after an action. These show that the product works, not only
   that it loads.
4. **Phone shots:** if the app is responsive, a pair at least; each main page when mobile was
   asked for.
5. **Dark mode or settings:** only if the app supports it and it adds something.

Unless they were asked for or are part of what the product is, skip empty states (unless they
are designed), loading screens and error pages. Name files for what they show:
`dashboard.webp`, `share-dialog.webp`, `phone-editor.webp`.

In the README:

- **Phone shots display at least about 250 px wide** (`width="260"`). Below that the text cannot
  be read. The phone file itself is about 560 px wide, so it stays sharp on high-density
  screens.
- **Every caption names the page and its route** (**Account** `/account/`), so readers can find
  it in the app and in the code.
- **Reuse what the repo has.** Icons, wordmarks and existing screenshots are referenced where
  they are, not copied into a new folder, so there is one file to update when they change.

## The shot spec

A JSON file listing the shots, in order. Shots with the same viewport and colour scheme share a
browser context (cookies, localStorage), so an earlier shot can set up state for a later one.

```json
{
  "base_url": "http://localhost:3000",
  "shots": [
    {"name": "home", "path": "/", "hide": [".cookie-banner"]},
    {"name": "features", "path": "/", "scroll_to": "#features"},
    {"name": "cart-open", "path": "/products/espresso",
     "click": ["[data-add-to-cart]", "#cart-button"], "wait_for": "#cart[open]"},
    {"name": "settings-dark", "path": "/settings", "color_scheme": "dark"},
    {"name": "phone-home", "path": "/", "viewport": "phone"},
    {"name": "pricing-full", "path": "/pricing", "full_page": true}
  ]
}
```

| Field | Meaning |
|---|---|
| `name` | File name without extension. Descriptive kebab-case. Required. |
| `path` | Path under the base URL, or a full `http(s)://` or `file://` URL. Required. |
| `viewport` | `"desktop"` (1440x900 at device scale 2) or `"phone"` (390x844 at scale 3, mobile, touch). Default desktop. |
| `color_scheme` | `"light"` or `"dark"`, sets `prefers-color-scheme`. Default light. |
| `full_page` | `true` captures the whole page; the page is scrolled through first so lazy images load. |
| `click` | Selectors clicked in order (add to cart, open a menu, open a dialog). |
| `wait_for` | A selector that must be visible before the shot, checked after the clicks. |
| `scroll_to` | A selector scrolled to the top of the viewport. |
| `hide` | Selectors hidden with `display: none` (cookie banners, chat bubbles, dev toolbars). |
| `delay_ms` | Extra wait before the shot, for the rare animation the CSS freeze cannot stop. |

For one or two quick shots, skip the file: `--shot home=/ --phone-shot phone-home=/`. In Git
Bash on Windows, a bare `/` argument is rewritten into a Windows path; use a spec file there, or
set `MSYS_NO_PATHCONV=1`.

Every shot runs with `prefers-reduced-motion: reduce`, with CSS that ends animations and
transitions instantly and hides the text caret, and waits for the network to go idle, for images
and for web fonts. That makes shots repeatable: run it again after a UI change and the new image
differs only where the UI did.

## Capturing and converting

```bash
python scripts/capture_screenshots.py --spec shots.json --out <scratch>/shots
python scripts/to_webp.py <scratch>/shots --out docs/images
```

Or in one go when the Playwright Python also has Pillow:
`capture_screenshots.py --spec shots.json --webp-dir docs/images`.

| Shot | Captured at | Saved as | Typical size |
|---|---|---|---|
| Desktop | 1440x900 CSS px, scale 2 (2880x1800 PNG) | 1600 px wide WebP, quality 84 | 40 to 90 KB |
| Phone | 390x844 CSS px, scale 3 (1170x2532 PNG) | 560 px wide WebP | 30 to 70 KB |

The reference README this skill grew from used nine shots for about 590 KB in total. Aim for
under about 1 MB of new images; `to_webp.py` warns when its output folder passes that, and
`render_check.py` warns when the images the README shows that are new or changed in the working
tree do. Images already committed are reported separately and do not count against it. If over:
drop the weakest shot, lower `--quality` to 75, or use `--max-width 1400`. Keep the PNGs outside
the repo; only the WebP files go into `docs/images/` (or wherever the repo keeps its images).

Existing files in that folder are the user's: they may be linked from other docs, issues or a
website. `to_webp.py` replaces files with the same name, so give new shots new names or ask
before replacing one, and list images the new README no longer uses rather than deleting them.

`to_webp.py` treats an image as a phone shot when its name contains "phone" or "mobile", or when
it is portrait and at most 1300 px wide. It never enlarges, keeps transparency, drops EXIF and
XMP metadata, and renames files to kebab-case.

## Checking each image

Open every image before it goes into the README, and look for:

- spinners, skeleton loaders, half-loaded fonts or images;
- framework error overlays and dev toolbars (Next.js, Vite, React Query devtools);
- cookie banners, chat widgets, "update available" toasts;
- the word "localhost", test hostnames or debug flags visible in the UI;
- anything personal or secret (see below).

Recapture rather than editing pixels. An edited screenshot is a fake screenshot.

## Privacy

Screenshots are published with the repo. Use demo or seed data only: never real customers,
real emails, real names, real order numbers, API keys, tokens, internal URLs or admin panels
with live data. If the only way to show a screen is with real data, leave it out and say why.
`to_webp.py` writes no EXIF or XMP metadata, so a photo converted with it does not carry camera
or location data into the repo.

## When there is no UI to capture

Never draw a fake screenshot or generate an image that pretends to be the product.

- **Command-line tool:** run the real command and paste the real output in a `console` block.
  Trim long output with a `...` line, but do not change what remains. If the repo already uses
  a terminal recording tool, its output can be used; do not add one just for the README.
- **Library:** a short code example and its real output, ideally taken from a test or example
  that runs in CI.
- **Infrastructure only:** the architecture diagram is the hero.
- **Native or desktop app that cannot be driven:** use screenshots or images already in the repo
  (docs, store listings, release notes), referenced where they are, or ask the user to provide
  them. A web build, an Electron renderer served on localhost, or a Storybook can sometimes be
  captured instead; say in the caption what it is if it differs from the shipped app.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank or half-drawn page | Add `wait_for` with a selector from the loaded state. |
| `network never went idle` note | The app polls or streams; the shot is still taken. Add `wait_for` if content is missing. |
| A dialog or menu is missing | Check the `click` selectors in the preview pane or with the browser devtools; add `wait_for` for the open state. |
| Fixed header covers the `scroll_to` target | Scroll to an element just above it, or hide the header with `hide` for that shot. |
| Fixed banner repeated or stuck mid-page in a `full_page` shot | Hide it with `hide`. |
| Images missing lower on a long page | Use `full_page` (it scrolls first) or `scroll_to` near them. |
| An animation still mid-way | Add `delay_ms`; for JavaScript-driven animations (canvas, WebGL), there may be an app setting to pause them. |
| `ERR_CONNECTION_REFUSED` | The app is not running at that address or port. |
