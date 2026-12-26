# Colour and depth

Read this when setting tokens, and whenever colours clash, shadows look dirty or dark mode looks flat.

Contents: [Building the palette](#building-the-palette) · [Neutrals](#neutrals) ·
[Meaning colours](#meaning-colours) · [Borders](#borders) · [Shadows](#shadows) ·
[The lit button](#the-lit-button) · [Dark mode](#dark-mode) · [Gradients](#gradients) ·
[Photos](#photos) · [Contrast](#contrast)

## Building the palette

Name colours by job and not by shade: background, surface, raised, ink, muted, line, accent, text on
accent, good, bad, shadow. Components then use the job, and a theme is a second set of values.

Work in OKLCH. Its three numbers are lightness, chroma (how strong the colour is) and hue. Colours
with the same lightness look about equally light, which HSL does not manage: in HSL a yellow and a
blue at 50 percent are far apart.

```css
--tag-1: oklch(76% .11 30);
--tag-2: oklch(76% .11 145);
--tag-3: oklch(76% .11 250);
```

- **Watch the edge of the screen's range.** Not every hue can be equally strong at the same lightness.
  Too much chroma gets pulled back to what the screen can show, and the set stops matching. Lower the
  chroma until every hue in the set fits. See `oklch-palette`.
- **Equal lightness is not equal contrast.** Check text against its background separately.
- **A flat set is for equal things,** such as categories. It also takes away the light and dark
  difference that colour blind readers and grey printouts rely on, so add labels. For steps from light to dark, change the
  lightness, and let chroma fall toward both ends.
- OKLCH works in every main browser. If the project uses hex, keep hex and use OKLCH to work out the
  values.

**Do not pick colours from a list of feelings.** Blue means trust, green means nature, black means
expensive: such lists are too simple. What a colour says depends on the culture, the trade, the contrast
and the type beside it. White is for weddings in one place and for funerals in another, and when every bank
is blue, blue says nothing about one bank. Start from the subject, as in `direction.md`, then ask people
from its own audience whether the result says something you did not mean.

## Neutrals

Give every grey a little of one hue, usually that of the leading colour. Mixing cool grey text, warm
grey borders and pure grey surfaces is a common sign that nobody chose them. In OKLCH keep the hue the
same and the chroma very low, about .005 to .03, from the background to the ink. See
`one-hue-neutrals`.

A pure neutral grey is a fine choice when it is deliberate, for example around photographs whose
colour must not be tinted.

## Meaning colours

Green for success and red for danger keep their meaning, and their exact shade belongs to the palette.
On a warm page an olive green and a brick red fit better than the bright defaults. Keep them clearly
different from each other and from the accent. Many people cannot tell red and green apart, so
always add words or an icon. See `urgency-words`.

## Borders

A border made from transparent ink suits any surface below it, where a solid grey looks pasted on.

```css
--line: light-dark(rgb(0 0 0 / .12), rgb(255 255 255 / .16));
```

- **Switch it for dark mode.** Black at 12 percent almost disappears on a dark surface, so use a
  transparent light colour there.
- Tint the ink toward the palette's hue instead of using pure black.
- Over a photo, neither may show. Use an inner line or a scrim there.
- Transparent lines that overlap get darker where they cross, which shows in tables. Collapse the
  borders, or use a solid colour there.
- The outline of an input is how people find it, and a 12 percent line is too faint for that (see
  [Contrast](#contrast)). Use a stronger line for form fields.

See `alpha-borders`. `light-dark()` needs `color-scheme: light dark` on the root.

## Shadows

Think of light, not of shadow. There is one light, above the page, and everything agrees with it.

- **Tint it.** Use a darker version of the surface it falls on. Grey on a coloured surface looks
  dirty. See `tinted-shadow`.
- **Use two layers:** a tight dark one where the object meets the page, and a wide soft one for height.
- **Height means something.** The page is flat, a menu floats, a dialog floats highest. If every card
  has a shadow, none of them stands out.
- **A border or a shadow, usually not both** at full strength.

## The lit button

One way to make a main button feel like an object, in `lit-button`. Four layers do the work:

```css
.button {
  background: linear-gradient(var(--accent-light), var(--accent));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .35),   /* light on the top edge */
    inset 0 -2px 0 rgb(0 0 0 / .2),         /* shade on the bottom edge */
    0 1px 2px rgb(0 0 0 / .4),              /* contact with the page */
    0 8px 24px -6px var(--accent-glow);     /* soft glow in its own colour */
}
.button:active {
  translate: 0 1px;
  box-shadow: inset 0 2px 4px rgb(0 0 0 / .27);
}
```

On press the lighting turns inside out: highlight, contact and glow go, and a dark inner shadow
appears at the top. Make the press almost instant, about 50 ms, and the release about 150 ms.

- **It is a style, not a rule.** On a flat, printed or very quiet direction it looks out of place, and
  some people find it dated. Use it for one main action.
- **Check the label at the lightest point of the gradient.** White on a pale violet such as `#7c7cff`
  is only about 3.4 to 1, too low for normal size text.
- Add the other states from `components-and-states.md`. Lower the glow in dark mode.

## Dark mode

Design it or leave it out. Swapping the numbers does not work.

- **Higher surfaces are lighter,** because shadows barely show on dark. Example steps: page at 15
  percent lightness, card at 22, menu at 30. See `dark-elevation`.
- **Avoid pure black with pure white.** Slightly tinted dark surfaces and slightly soft text are easier
  to read for long.
- **Accents need to be lighter and a little weaker** in chroma, and the text on them often turns dark.
- **Light text on dark looks heavier.** Consider a little less weight, though never thin at small sizes.
- Dim very bright pictures slightly, and check logos and diagrams with transparent backgrounds.
- Follow the system setting, offer a switch if there is one, remember the choice, and set it before the
  first paint so the page does not flash. Declare `color-scheme` so form controls and scroll bars match.

`theme-wipe` animates the change. It is rare enough for a flourish, but keep it short.

## Gradients

Two strong colours far apart on the wheel often meet in a grey or muddy middle. That happens because
ordinary colours such as hex blend in sRGB unless you ask for something else.

```css
background: linear-gradient(90deg in oklab, #2563eb, #f59e0b);
background: linear-gradient(90deg in oklch, #2563eb, #f59e0b);
```

- **`in oklab`** goes straight across, so it is smoother and stays between the two colours. Start here.
- **`in oklch`** goes round the colour wheel. The middle stays vivid, but it passes through hues you did
  not ask for. Blue to amber goes through purple and pink. Use it when you want those colours, and pick
  the way round with `shorter hue` or `longer hue`.
- Both work in all main browsers since June 2024. Put a plain gradient on the line before for older
  ones. See `oklch-gradient`.
- Often the best gradient stays within one hue, from a little lighter to a little darker.

**A gradient with atmosphere is built, not picked.** Two stops in a straight line look like a default. To
make one that carries a poster or a first screen:

1. Choose four colours from one named subject: a pale base, two middle colours of one family and a deep end.
   A lake early in the morning gives mist, shallow water, deep water and the dark bottom.
2. Order them from light to deep. The pale end holds dark text and the deep end holds light text. Keep words
   out of the middle, where neither has enough contrast.
3. Bend the light. Put a large `radial-gradient` off centre, outside an edge, so the bands are curves, and add
   one soft second light if a corner looks flat. Blend `in oklab`.
4. Add a little grain: a small still tile of SVG `feTurbulence` in a soft blend, just enough to hide banding.
   Save it as a picture for very large areas, and never animate it.

See `grain-gradient`. **Flat colour is better** behind anything people read for long, on controls and small
areas, in tools used all day, beside photos, for print or one ink directions, and whenever the gradient has no
answer to "why these colours". Blue to purple is the one everybody has seen.

**Fades to transparent need several stops.** A two stop scrim ends in a line you can see, because the
eye notices the sudden change of slope. Ease it:

```css
background: linear-gradient(to bottom,
  rgb(0 0 0 / .8) 0%, rgb(0 0 0 / .69) 19%, rgb(0 0 0 / .54) 34%,
  rgb(0 0 0 / .38) 47%, rgb(0 0 0 / .22) 61%, rgb(0 0 0 / .08) 80%, transparent 100%);
```

Reverse it when the text is at the bottom. See `eased-scrim`. Check the text over the brightest photo
it may ever sit on.

## Photos

- **Product shots on white:** `mix-blend-mode: multiply` makes the white disappear into a light card.
  It works only on light surfaces. On a dark one the product turns almost black, and on a strong colour
  it takes on that colour. Use a cut out image with transparency there, or keep a light card in dark
  mode. If nothing changes, a parent with its own stacking context may be isolating the picture. See
  `multiply-photos`.
- **Overlapping pictures, such as a row of faces:** set `opacity` on the parent. On each child, the
  overlaps show through. See `group-fade`.
- **Rows that scroll off the side:** fade the edges with a mask on the scrolling box, not on the cards,
  so it works over any background. Remove the fade at an end where there is nothing more, or the first
  card looks cut. See `masked-carousel`.

## Contrast

WCAG AA asks for 4.5 to 1 for normal text and 3 to 1 for large text (about 24 px, or 19 px bold) and
for the parts of a control needed to recognise it, its focus ring included. Disabled controls are exempt, but still have to be
readable enough to understand. Test muted text, placeholder text, text on the accent and text over
pictures, in both themes. Those four fail most easily.
