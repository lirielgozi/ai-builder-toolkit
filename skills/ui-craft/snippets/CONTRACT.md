# Snippet contract

One effect per file: `snippets/<group>/<slug>.html`. The demo page is generated from these files, so the code a reader copies is the code that runs.

Groups: `buttons`, `controls`, `surfaces`, `feedback`, `entrances`, `page`, `loops`, `craft`.

## File layout, in this order

1. An HTML comment with one `key: value` per line: `title`, `use` (when to reach for it), `avoid` (when not to), `try` (what the visitor does, such as "Click it" or "Hold it down"), `source` (`reel 6`, `reels 1, 6` or `added`), optional `size: wide` or `size: full`, optional `order` number.
2. One `<style>` block.
3. The markup, with one root element that has class `uc-<slug>`.
4. Optional single `<script>` block.

## Rules

- Every selector starts with `.uc-<slug>`. Keyframes and `@property` names start with `uc-<slug>-`. No ids unless prefixed the same way. No `:root`, `body`, `html` or bare element selectors. Effects on the page itself are the one exception.
- Colours, easings and durations come from the variables in `tokens.css`. A one-off colour needs a reason. It must look right in light and dark.
- The script is an IIFE that loops over `document.querySelectorAll('.uc-<slug>')`, touches nothing outside its root and needs no library.
- Works with keyboard and touch. Real `button`, `input`, `dialog`. Visible `:focus-visible`. Targets 44px or larger. Correct aria state.
- Under `prefers-reduced-motion: reduce` the result is still shown, movement is removed, short fades may stay.
- Animate `transform`, `opacity` and `clip-path`, and `filter` on small areas. If a layout property is animated, say why in a CSS comment.
- Interruptible: state changes use transitions or retargeted springs, never a queue. No `transition: all`.
- Fits a stage 280px wide without overflow. The stage centres it and is about 240px tall. `size: wide` spans two columns. `size: full` takes the whole row with its text below, for the few parts that show a whole screen. It must still fit 280px.
- Loops run only while visible: the page sets `data-paused` on a stage, which pauses CSS animations. Script loops must stop while their root is inside `[data-paused]`.
- Text inside demos is believable product copy. No lorem ipsum, emoji icons or invented testimonials.
- Prose, comments and visible text use plain punctuation: no semicolons in prose, no em dash or en dash.
