# Components and states

Read this before calling any component done. Most of what makes an interface feel finished is in the
states that a still picture never shows.

Contents: [Controls](#states-of-a-control) · [Focus](#focus) · [Targets](#touch-targets) ·
[Buttons](#buttons) · [Loading, empty and error](#loading-empty-and-error) · [Forms](#forms) ·
[Menus, dialogs and panels](#menus-dialogs-and-panels) · [Destructive actions](#destructive-actions) ·
[Urgency](#urgency-in-words) · [Page details](#page-details) · [Accessibility pass](#accessibility-pass)

## States of a control

| State | What it should do | Watch for |
|---|---|---|
| Rest | Look like something you can use | Text that is a button but looks like text |
| Hover | A small change of tint, light or underline, 100 to 150 ms | Only inside `@media (hover: hover)`, or it sticks after a tap |
| Focus | A clear ring, with a gap | Removing the outline and putting nothing back |
| Active | Answer at once: 1 px down, or scale .98 | Moving so far that the pointer falls off |
| Selected | Different in shape or weight as well as colour | Selected and hover looking the same |
| Disabled | Faded but readable, and the reason is nearby | A dead button with no explanation. Often better to leave it active and explain on press |
| Loading | Same width, label says what is happening, second press ignored | A button that shrinks to a spinner |
| Done | A short confirmation in the same place | A message in a far corner of the screen |

Hover fits the thing. Links underline, table rows tint, cards that are links lift their title or
picture. One scale effect for all of them says nothing.

## Focus

```css
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
```

- `:focus-visible` shows the ring for the keyboard and mostly hides it for the mouse. Text fields show it
  either way, which is right.
- Check the ring on coloured sections and in both themes. The figures are under Contrast in
  `color-and-depth.md`.
- `overflow: hidden` on a parent can cut the ring. Use a negative offset there.
- A ring made only of `box-shadow` vanishes in Windows high contrast mode. Keep a real outline, even a
  transparent one.
- The ring may settle in by moving its offset a little. It must never arrive late. See `focus-ring`.

## Touch targets

The WCAG 2.2 AA minimum is 24 by 24 px, with some exceptions. Its stricter AAA size is 44 by 44, and that is
what we recommend. Keep a small icon and enlarge the area around it:

```css
.icon-button { position: relative; }
.icon-button::after { content: ""; position: absolute; inset: 50% auto auto 50%;
  width: 44px; height: 44px; translate: -50% -50%; }
```

Enlarged areas must not overlap, or people press the wrong one.

## Buttons

- One main button per view. The rest are quieter.
- The label is a verb and a thing, on one line: "Save changes", "Pay invoice".
- Use a real `button` for actions and a real `a` for going somewhere. A clickable `div` has no keyboard,
  no focus and no role.
- Keep the width steady when the label changes. Stack both labels in one grid cell. See `copy-swap`.
- Tell screen readers about the result with a small `aria-live="polite"` region.

## Loading, empty and error

- **Loading:** match the final layout, so nothing moves when data arrives. Fill parts in reading order.
  Keep old results on screen while new ones load, instead of blanking the page. See `skeleton-handoff`
  and `fast-search`.
- **Optimistic updates:** show the result at once when it nearly always succeeds and is easy to undo,
  such as a like. If it fails, put it back and say so. Never do this for payments or deletions.
- **Empty, first use:** say what will be here and give the one action that fills it. This is often the
  first screen a new user sees.
- **Empty, no matches:** repeat what they searched for and offer a way out, such as clearing a filter.
- **Error:** say what happened, whether their work is safe, and what to do next, in plain words. Put it
  where it happened and keep what they typed. "Something went wrong" helps nobody.
- **Partly failed:** show what did load and mark what did not.
- **Extremes:** test with one item, a thousand items, a very long name, no picture and a slow network.

## Forms

- Every field has a visible label. Placeholder text is not a label, because it goes when typing starts.
- Ask for less. Every field needs a reason.
- Check a field when the person leaves it, not on every key. Once it shows an error, clear it as soon as
  the value is right.
- Put the error under its field, connect it with `aria-describedby`, set `aria-invalid`, and move focus to
  the first problem when the form is sent.
- Use the right `type`, `inputmode` and `autocomplete`, so phones show the right keyboard and password
  managers work. Never block pasting.
- Mark the rarer kind, optional or required, in words.
- Size a field to its answer. A postcode field as wide as an address is confusing.
- One column. Side by side only for pairs such as expiry and security code.
- **Accept what people type.** Spaces, dashes, capitals and several ways to write a date should not be errors.
  Clean the value in code, show the one clear form you understood, and let the person correct it. If it can
  mean two things, such as 03/04, ask which and never guess. Read dates as local dates, because
  `new Date("2026-01-15")` is midnight in UTC and can show as the day before. Do not stretch this to
  passwords, amounts of money or security checks. See `forgiving-date`.
- **Refuse clearly.** On sending, change the border and icon, say in words what to fix, keep what was typed and
  put focus in the field. One short shake of a few pixels, about 350 ms, can add "no", but only on sending and
  never while someone types. The words do the work, so reduced motion loses nothing. See `error-shake`.
- **Group long numbers** in threes or fours, as they are printed on the card. Grouping is only for the eye:
  accept a pasted number with or without spaces, and copy and send plain digits. Keep the caret by the same
  digit when the gaps move. See `grouped-digits`.
- Keep native `select`, `input type="range"` and `input type="checkbox"` underneath custom looks. See
  `toggle-squash`, `slider-tilt` and `tab-glide`.

## Menus, dialogs and panels

- Menus grow from the button that opened them, close with Escape, an outside press or a choice, and give
  focus back to the button. See `origin-menu`.
- Use `<dialog>` with `showModal()`. It keeps focus inside, closes with Escape and makes the page behind
  inactive. Its title names it with `aria-labelledby`.
- Use a dialog only when the user must decide before going on. Otherwise edit in place or use a panel.
- Name the buttons by what they do. "Delete project" and "Keep it" beat "OK" and "Cancel".
- A panel can be closed half way through opening. See `side-panel`.
- `popover` gives simple menus and tips light dismissal without script.
- Lock the page behind a modal so it does not scroll, without the page jumping when the scroll bar goes.
  `scrollbar-gutter: stable` helps where scroll bars take up room, but it keeps that strip empty on pages
  that never scroll, and the strip shows in screenshots. Set it only on pages that do scroll, or pad the
  page by the bar's width while the dialog is open.

## Destructive actions

Match the guard to the damage:

| Damage | Guard |
|---|---|
| Easy to put back | Do it at once and offer Undo |
| Hard to put back | A dialog that names the thing and what will be lost, or a held press |
| Cannot be put back, or affects others | Type the name to confirm |

Undo is usually kinder than a question, because people learn to press Yes without reading.

A held press (`hold-to-confirm`) fills steadily, drains quickly when released early, and works with
Space and Enter held down. People do not expect it, so the label must say "Hold to delete". Some people
cannot hold a press, so offer another way, such as a dialog when it is activated by assistive
technology.

Keep the dangerous action away from the usual one, and never give it the main button style unless the
dialog is about it.

## Urgency in words

Colour alone does not say why. "Invoice 204, 12 March" in red is a puzzle. Write "9 days late" with an
icon and put "Pay now" beside it. The words work for people who do not see the colour, in print and in a
quick glance. Keep urgency true: no invented countdowns or stock warnings. See `urgency-words`.

## Page details

Set these on every page, since a leftover starter title is the clearest sign of an unfinished site:

```html
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tide times for Port Ellery | Harbour Tables</title>
<meta name="description" content="Today's high and low water, updated each morning.">
<meta property="og:title" content="Tide times for Port Ellery">
<meta property="og:image" content="https://example.com/share/port-ellery.png">
<link rel="icon" href="/icon.svg">
```

- Each page has its own title and description.
- The share image is a full address, 1200 by 630 px, readable when small.
- Do not block zoom with `user-scalable=no` or `maximum-scale`.
- Design the 404 page, the print view if people print it, and the text selection colour.

## Accessibility pass

- [ ] Everything works with Tab, Shift Tab, Enter, Space, Escape and arrow keys where expected
- [ ] Focus is always visible and moves in reading order
- [ ] One `h1`, headings in order, landmarks such as `main` and `nav`
- [ ] Pictures have `alt` text, or an empty `alt` if they are decoration
- [ ] Icon buttons have names, and state is given with `aria-pressed`, `aria-expanded` or `aria-selected`
- [ ] Text still works at 200 percent zoom, and the layout at 320 px wide
- [ ] Changes that happen away from focus are announced
- [ ] Contrast passes in both themes (see `color-and-depth.md`)
- [ ] It makes sense with reduced motion (see `motion.md`) and in high contrast mode

Try it once with a screen reader if you can. If you cannot, say that it was not tested.
