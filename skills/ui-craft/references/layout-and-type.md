# Layout and type

Read this when building the structure, or when a page feels untidy and it is hard to say why.

Contents: [Alignment](#alignment) · [Spacing](#spacing) · [Hierarchy and choice](#hierarchy-and-choice) ·
[App screens and dashboards](#app-screens-and-dashboards) ·
[Reflowing by areas](#reflowing-by-areas) · [Corners](#corners) · [Type details](#type-details) · [Icons](#icons) · [Phones](#phones) ·
[Full height sections](#full-height-sections)

## Alignment

**Use as few edges as you can.** Draw a line down the left of every item in a card. A logo, title, text
and button that begin at six different places look messy even when nobody can say why. Aim for one main
edge, and one more for text that sits beside icons. See `alignment-edges`.

**Let highlights stick out.** When the current row in a menu gets a background, its icon and text should
stay in line with the others. Give the row padding and an equal negative margin:

```css
.row { padding: 8px 12px; margin-inline: -12px; border-radius: 8px; }
```

Leave at least that much room around the list, or a phone will clip it. See `highlight-outside`.

**Hang opening quote marks.** A quote mark at the start pushes the first line in by its own width, so the
text edge looks bent. Hang it outside:

```css
.quote { text-indent: -.45em; }                    /* tune to the font */
@supports (hanging-punctuation: first) {
  .quote { text-indent: 0; hanging-punctuation: first; }
}
```

`hanging-punctuation` works only in Safari, so the indent does the job elsewhere. It affects the first
line only, so quotes of several paragraphs need it on the first one. See `hanging-quote`.

**Trust the eye over the ruler.** A play triangle centred by numbers looks too far left. Nudge icons,
round shapes and capitals until they look centred.

## Spacing

- Pick one scale and stay on it, for example 4, 8, 12, 16, 24, 32, 48, 72, 112.
- Space shows what belongs together. The gap inside a group is clearly smaller than the gap around it,
  about half or less. Headings sit closer to what follows than to what came before.
- Let sections differ. Even gaps down the whole page read as a template.
- Prefer `gap` on the parent to margins on children. It leaves no odd space at the end.

## Hierarchy and choice

- **One thing first.** Squint at the page. If two things fight, make one smaller and not the other
  bigger.
- **Make important targets large and near.** Bigger and closer things are quicker to reach (Fitts's
  law). A small icon can have a large invisible hit area.
- **Offer fewer choices at once.** Eight equal options slow people down (Hick's law). Show the usual two
  and put the rest behind "More". A long list people already know the order of, such as countries, is
  fine with search.
- **Put familiar things in familiar places.** People arrive knowing other sites (Jakob's law). Where the page
  reads left to right, they look for the logo at the top left, leading home, and for search, account and cart
  at the top right, with the cart last. Mirror this for right to left languages. Be original in the type,
  colour and pictures, and not in where the cart is.
- **Let one item differ.** The odd one out is remembered (the Von Restorff effect), so highlight one plan
  and not two. Use more than colour, and only recommend what really suits most people. See
  `featured-plan`.

## App screens and dashboards

People read these every day, so calm beats impressive.

- **One leading figure in each card.** Make it large and let the rest support it. If two figures matter
  equally, they want two cards. Move what you take out to the detail view, and do not just delete it.
- **A change names its period.** "8 percent up" says little. "8 percent up vs last month" can be used.
- **No pill around every small fact.** A count in a menu is a plain number, on one right edge with the
  others. Keep pills for the rare state that someone must notice.
- **Names before numbers.** Show the customer, the category or the product. The internal id goes in the
  detail view, where support can still find it.
- **One pale tray behind each column of cards.** It shows what belongs together without more borders.
- **Labels in sentence case.** Spaced capitals on every section are slow to read and all shout alike.

For the menu beside the page, with folding groups and an icon rail, see `app-sidebar`.

## Reflowing by areas

When a layout has parts of different sizes, name them once and redraw the map at each width:

```css
.wrap { container-type: inline-size; }
.grid { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "photo" "price" "map"; }
@container (width >= 480px) {
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "photo photo" "price map"; }
}
```

- **Ask the container, not the window.** `@container` also works in a side column or a resized panel, where
  `@media` sees no change. Use `@media` when the grid is always as wide as the window.
- **Areas move the picture, not the order.** Tab and screen readers follow the source. Write it in the order
  of the single column, then draw maps that still read in that order, row by row.
- **Every map is a full rectangle,** with each name in one solid block. One broken name makes the whole map
  invalid. Give the part that leads the largest area at every width.
- **Tiles adapt inside.** With `container-type: size` on a tile, its content can answer to the tile: picture
  beside the text when it is short and above when it is tall, three rows that become one line. Rearrange
  before you hide. The tile then needs a height from its row, since its content no longer gives it one.
- **Between breakpoints tiles only stretch.** Motion belongs to the moment the map changes.

See `bento-reflow`, and the warning about bento grids under Layout in `direction.md`.

## Corners

Nested corners look right when they share a centre. The inner radius is the outer radius minus the gap
between them:

```css
.outer { --r: 24px; --gap: 10px; border-radius: var(--r); padding: var(--gap); }
.inner { border-radius: max(0px, calc(var(--r) - var(--gap))); }
```

- The floor of zero matters when the gap is larger than the radius. CSS already limits a negative
  `calc()` radius to zero, but writing `max()` shows the intent and is safer when the value is reused.
- Count a border as part of the gap if there is one.
- When the gap is large the corners stop looking related, so a small fixed radius is fine.
- Let radius carry character. Square corners suit printed and technical directions, and full pills suit
  playful ones. The same 12 px on everything is what you get when nobody chose.

See `concentric-radius`.

## Type details

- **Line length:** about 45 to 75 characters for reading, `max-width: 65ch` or so.
- **Line height:** about 1.5 for body text, 1 to 1.15 for large headings. Longer lines need more.
- **Letter spacing:** slightly tighter on large headings, normal on body, slightly wider on small
  capitals.
- **No thin weights at small sizes.** Use 400 or more below about 18 px. Thin strokes break up,
  especially on ordinary screens.
- **Body text at 16 px or more,** and inputs too, because iPhones zoom into a field with smaller text.
  Keep even labels at 12 px or above.
- **Headings:** `text-wrap: balance` evens out the lines and works in every main browser. It is meant for
  short text. `text-wrap: pretty` avoids a lonely last word in paragraphs. Firefox does not have it yet
  and simply ignores it.
- **Numbers in columns, or that change in place:** `font-variant-numeric: tabular-nums`, so they line up
  and do not jump.
- **Codes and passwords:** `font-variant-numeric: slashed-zero` tells zero from the letter O. It works
  only if the font has that form, and most web font subsets drop it. Check by eye, or choose a mono
  with a slashed or dotted zero. For codes people type by hand, leaving out O, 0, I and 1 is better.
- **Real quote marks and apostrophes,** and units held to their number with a non breaking space.
- **Use `rem` for type,** so the size people set in their browser is respected.

## Icons

- **Match the stroke to the text beside it.** A hairline icon next to bold text looks like it came from
  another site. Compare the icon's line with the stem of a letter, then adjust `stroke-width`. It scales
  with the picture, so a 24 unit icon shown at 16 px draws its lines at two thirds of the number you set.
  See `icon-weight`.
- One set, one stroke, one corner style. No emoji.
- Draw at sizes where lines land on whole pixels, or they look soft on ordinary screens.
- Use an icon where it speeds up recognition. An icon that needs its label to make sense is decoration.
- Icon only buttons need an accessible name and usually a tooltip.

## Phones

- **Nothing scrolls sideways.** The usual causes are long links, wide tables, code, fixed widths and flex
  children that refuse to shrink:

  ```css
  .text { overflow-wrap: anywhere; }
  .flex > * { min-width: 0; }
  ```

  Fix the cause. `overflow-x: hidden` on the page hides it and can break sticky headers. Give a wide
  table its own scrolling box.
- **Button labels stay on one line.** Use `white-space: nowrap` with a short label. Before forcing it,
  test at 320 px, with large text and in the longest language, because a label that cannot wrap can
  overflow. Stack the buttons if they do not fit.
- **Design the phone layout, do not just stack it.** Reorder, shorten and drop things. Keep the main
  action where a thumb reaches.
- **No hover on touch.** Anything shown on hover needs another way to reach it.
- **Respect the notch:** `padding-bottom: max(16px, env(safe-area-inset-bottom))` on bars fixed to the
  edge, with `viewport-fit=cover`.

## Full height sections

On phones `100vh` is the height with the address bar hidden, so the bottom of the page is covered while
the bar shows. Two newer units fix this, for different jobs:

| Use | Unit | Why |
|---|---|---|
| Hero or any section in a scrolling page | `min-height: 100svh` | The height with the bar showing. It never changes, so nothing jumps, and a little of the next section peeks in later |
| App shell, full screen menu or overlay | `height: 100dvh` | Follows the visible area. It changes as the bar moves, which would shift a scrolling page |

```css
.hero { min-height: 100vh; min-height: 100svh; }  /* the first is for old browsers */
```

- Use `min-height` on a hero, so large text can push it taller.
- `dvh` does not update smoothly while the bar moves, so do not tie animation to it.
- Neither unit shrinks for the on screen keyboard by default. Test forms inside full height shells.
- Many heroes are better at their natural height, with real content showing below.
