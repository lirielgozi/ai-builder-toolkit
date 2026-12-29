# Web app recipes

Plain HTML, CSS and script, with nothing to install. Each page works on its own beside `base.css`, which holds the
colours, the insets, the switch and the message with Undo. Replace its colours with the project's own.

| File | Good to know |
|---|---|
| `action-sheet.html` | A real `dialog`, so focus, Escape and the way back are handled |
| `bottom-sheet.html` | Two heights. Drag the top, or press the grabber and Close |
| `haptic-feedback.html` | Chrome on Android only |
| `hud.html` | Your own note inside the page, not the system one |
| `jiggle-mode.html` | Moves with buttons, not by dragging. Needs `undo-snackbar.js` |
| `keyboard-form.html` | The button stays above the keyboard |
| `loading-empty-error-offline.html` | Add `#slow`, `#empty` or `#error` to the address |
| `one-time-code.html` | In the sample 123456 is right |
| `permission-ask.html` | Notifications. On an iPhone only after Add to Home Screen |
| `pull-to-refresh.html` | For an installed app. In a browser tab the browser has its own |
| `swipe-actions.html` | Needs `undo-snackbar.js`. A mouse uses the More button |
| `symbol-effect.html` | A drawn heart, not a system symbol |
| `tab-bar.html` | Links with addresses, so Back works |
| `tab-bar-looks.html` | Ten looks for that bar, chosen with `data-look`. Add `?look=glass` to the address to try one. Copy the shared part and one look. The demo page is built from this file, so run `demo/build.py` after a change |
| `undo-snackbar.html` | Shows how to use `undo-snackbar.js` |
| `week-strip.html` | A week that opens into the month. Add `?lang=he` for Hebrew or `?day=2028-02-29` for a day. Copy the parts between the `week-css` and `week-js` marks. The demo page is built from this file too |

There is no file for `dynamic-island` and `live-activity`, because a website cannot do them. There is none for
`shake-to-undo` either. An iPhone asks people for motion access first, which costs more than a visible Undo.

## To make it an installed app

Serve it over HTTPS, link a manifest, and keep the viewport line. `viewport-fit=cover` is what makes the
`env(safe-area-inset-*)` values in `base.css` work.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#eef2f1">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0f1614">
```

```json
{
  "name": "Garden turns",
  "short_name": "Garden",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#eef2f1",
  "theme_color": "#eef2f1",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

An installed app has no address bar and no Back button of its own on an iPhone. Give every deeper screen a visible
way back.

## Tested with

Chromium in December 2026 at 390 px with touch emulation, in light, dark, landscape, right to left and reduced
motion, and at 320 px with text at 200 percent. An automated accessibility check found nothing in light or dark.
**Not tested in Safari or on a real phone.** The keyboard was imitated by making the window shorter, so try
`keyboard-form.html` on an iPhone first.
