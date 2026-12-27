# Motion

Read this before writing any animation. For ready made effects see `snippets.md`.

Contents: [Should it move](#should-it-move) · [Durations and easing](#durations-and-easing) ·
[Springs](#springs) · [Principles](#principles) · [Interruption](#interruption) ·
[Numbers that change](#numbers-that-change) · [Loops and loading](#loops-and-loading) ·
[Performance](#performance) · [Reduced motion](#reduced-motion) · [Browser support](#browser-support)

## Should it move

Motion is worth it when it answers a question: where did this come from, what changed, did my press
register, is it still working. Movement that answers nothing costs attention every time it plays.

Frequency decides the rest. Copying a link may happen a hundred times a day, so it only swaps an
icon. Publishing may happen once a week, so it can have a small celebration. A lovely 400 ms
animation on something used all day becomes a 400 ms wait. Actions started from the keyboard
usually want no animation at all.

## Durations and easing

These are working values, a starting point to tune by eye. They fit within the range that Nielsen
Norman Group describes, where most interface motion falls between 100 and 500 ms.

| What | In | Out | Easing |
|---|---|---|---|
| Press, hover, colour change | 100 to 150 ms | 100 to 200 ms | `ease-out` |
| Icon or label swap | 150 to 200 ms | same time, overlapping | `ease-out` with a small blur |
| Tooltip, menu, popover | 180 to 220 ms | 120 to 160 ms | out curve in, in curve out |
| Toggle, tab pill | 250 to 400 ms | mirrored | `ease-in-out` or a spring |
| Dialog, side panel | 250 to 350 ms | 180 to 250 ms | out curve in, in curve out |
| Something crossing the screen | 300 to 600 ms | shorter | `ease-in-out` along an arc |
| Rare celebration | up to about 1 s | fades by itself | spring or out curve |

```css
--ease-out: cubic-bezier(.22, 1, .36, 1);      /* arriving, and most responses to a press */
--ease-in: cubic-bezier(.5, 0, .9, .4);        /* leaving for good */
--ease-in-out: cubic-bezier(.65, 0, .35, 1);   /* moving from place to place on screen */
--spring: cubic-bezier(.34, 1.56, .64, 1);     /* one small overshoot */
```

- **Exits are quicker than entries.** The user has decided and wants the thing gone.
- **Bigger and further takes longer,** though not in proportion. About 300 ms is comfortable for a
  clearly visible move. It is not a rule for every element.
- **Linear is right for steady things:** progress, a hold that fills, a spinner turning, marching
  dashes. For things that move from one place to another it looks mechanical.
- **Avoid `ease-in` for anything arriving.** It delays the part the eye is waiting for.
- `easing-compare` and `duration-compare` in `snippets/craft/` show the difference side by side.

## Springs

A spring suits things a person pushes, drags or throws, because it can start from the current speed.

- In CSS, a bezier that passes 1 gives a single overshoot. For a real spring curve, sample one into
  `linear()` with many points.
- In script, keep a position and a velocity per value and step both each frame. Use the time since
  the last frame, so it runs the same on a 60 Hz and a 120 Hz screen, and cap that time so a
  background tab does not explode when it returns.
- Keep the bounce small in tools, a little larger in play. If a dialog visibly wobbles, it is too
  much.
- Do not overshoot opacity or colour, or anything that would show a gap at the edge of the screen.

## Principles

The old animation principles carry over to interfaces when used in small doses.

| Principle | In an interface | Snippet |
|---|---|---|
| Squash and stretch | A knob or ball stretches while moving and keeps its volume | `toggle-squash`, `balls` |
| Anticipation | A short dip or pull back before a big action, about 100 to 200 ms, on rare actions only | `send-anticipation` |
| Staging | Dim and shrink the page so the dialog is the one thing to look at | `dialog-staging` |
| Follow through | Attached parts arrive a little late and settle | `follow-through` |
| Slow in, slow out | Ease, do not slide at one speed | `easing-compare` |
| Arcs | A thing that travels follows a curve | `cart-arc` |
| Secondary action | The heart fills first, the number rolls just after | `like-roll` |
| Exaggeration | A check overshoots its size, then settles | `check-pop` |
| Solid drawing | An object that turns keeps its volume and its light source | `card-flip`, the coin in `icons` |
| Pose to pose | Decide the few poses that matter, then let the browser fill in the rest | `error-shake` |
| Staggering | Items follow one another, 30 to 90 ms apart | `stagger-list` |

**Set the key poses first.** Look at the start, the end and at most one or two moments between as still
pictures. If each one looks right and says what is going on, only then choose the time and the curve. A
state change needs just two poses and a transition. Add a middle pose for a wind-up, an overshoot or a
squash. If a paused frame looks broken, a better curve will not save it.

**Stagger with a limit.** Keep the whole group under about 500 ms, so shorten the gap as the list
grows and let everything after the eighth item or so arrive together. Nobody should wait to read.

**Grow from the source.** A menu scales from the corner that touches its button. Set
`transform-origin` to that corner and start near .9, not from 0. See `origin-menu`.

**Change the object, do not replace it.** An upload button that becomes the progress bar and then
the "Open file" button keeps one thing in one place, so the user never searches for it. When two
icons swap on the same spot, blur both by about 4 px so the eye reads one shape changing.

**Let parts move at different speeds.** A leading edge that goes first and a trailing edge that
catches up feels alive. Everything moving in lockstep feels like a slide show.

**Finish well.** People tend to remember the best moment and the end. Put the one rich moment at
the end of a flow, once the work has really succeeded.

**Tie motion to input honestly.** Magnetic and tilt effects need a fine pointer, so wrap them in
`@media (hover: hover) and (pointer: fine)` and make sure nothing depends on them.

## Interruption

People change their minds half way. A panel that has to finish opening before it can close feels
broken.

- Use CSS transitions for state changes. They start from the current value and reverse cleanly.
  Keyframes restart from the beginning and jump.
- In script, read the current position before setting a new target, or keep one spring running and
  only change its target.
- Never queue animations and never block input while one runs. Show the new state at once and let
  the visuals catch up.
- Fire real work from the event, not from the end of an animation. The exception is a hold to
  confirm, where the completed hold is the event. Even there, use a timer or check that the fill
  really finished, because `transitionend` does not fire when a transition is cancelled, has no
  duration, or was turned off for reduced motion.

## Numbers that change

A number may move when the movement says something the new digits alone do not: that it changed, which
way, and by how much. The pieces are in two groups:

- **Numbers** is for real products. Steps: `stepper-roll`, `flip-card`, `calendar-page`, `number-pop`, `like-roll`.
  Totals and prices: `price-drop`, `total-update`, `count-up`, `big-count`. A value with a picture: `ring-count`,
  `gauge-spring`, `progress-count`, `bar-labels`, `sparkline-update`, `star-rating`. Events: `bell-badge`,
  `scoreboard-point`, `countdown-ring`.
- **Specials** is for games, posters, launch pages and fun moments, such as `dice-roll`, `slot-machine` and
  `particle-number`. They may break the rules below, so they never carry a price, a balance or live data.

The rules for real products:

- **Direction carries meaning.** Digits travel up for more and down for less, everywhere in the product.
  `scoreboard-point` is a deliberate exception: its digits always drop in from above, like cards on a real
  scoreboard, because a point is an event and not a direction.
- **Move only the digits that changed.** The currency sign, commas, unit and label stay still.
- **Hold the width.** Use `font-variant-numeric: tabular-nums` and reserve room for the longest value, so
  nothing beside the number shifts.
- **The real value is set at once.** The text, the field and the data are right from the first frame. The
  moving digits are a picture on top, and nothing waits for them.
- **Say it once.** Hide the moving digits with `aria-hidden`, keep the true value as normal text, and send
  one sentence to a live region when the changes stop. An `output` element is a live region already, so do
  not put one around digits that roll.
- **Rapid presses interrupt cleanly.** Each press turns the digits on from where they are at that moment.
- **With reduced motion, swap at once.**
- **One thing after another.** First the total, then the badge that says what changed. First the old price
  is struck, then the new one lands.
- **Match the time to the moment.** About 200 to 250 ms for a stepper, about 550 ms for a price that drops,
  700 ms to 1 s for a total that is refreshed now and then.
- **Say it in words too.** "Was" and "now" beside a struck price, "Up" or "Down" beside an arrow. A line
  or a colour alone is lost on some people.

Refuse these, and say why:

- **Count ups on scroll or on page load,** above all on marketing totals. It is a well known generated look, and
  it shows a row of numbers that were never true. A count is fine right after an action that really changed the
  number, as in `count-up` and `big-count`, and never on money.
- **Scramble, slot machine, blur or particles on real data.** They hide the number while they run. They
  live in Specials, where they are fine for games and posters.
- **A balance or a checkout total that lags the truth.** People act on those. If the real value is not
  readable at once, do not animate it.
- **A struck price that was never charged.**

## Loops and loading

- **React fast.** Show that a press was heard at once, within about 100 ms. The Doherty threshold is
  a widely quoted target of 400 ms for a response. Treat it as a goal to design for, not a law.
- **Do not flash a loader.** If the answer often arrives at once, wait about 200 to 300 ms before
  showing one, and once shown keep it for at least 300 ms.
- **Known shape, use a skeleton** that matches the final layout exactly, then cross fade in reading
  order with nothing shifting. See `skeleton-handoff`.
- **Known length, use a progress bar** with a number. Unknown length, use a loader and say what is
  happening.
- **Loops on a page pull the eye forever.** Use one at a time, for something really in progress, and
  stop it when it is off screen. One moving part per icon and one accent colour.
- **Anything that moves by itself for more than five seconds** beside other content needs a way to
  pause, stop or hide it (WCAG 2.2.2). Nothing may flash more than three times a second.

## Performance

- Animate `transform`, `opacity` and `clip-path`. The browser can usually do the first two without
  laying out or painting the page again.
- `filter` and `backdrop-filter` are fine on something the size of an icon and costly on large areas.
- `box-shadow` repaints. For a big surface, put the stronger shadow on a pseudo element and fade its
  opacity.
- `width`, `height`, `top` and `margin` run layout again. Accept that only for one small element whose
  text must reflow, and say why in a comment. Otherwise scale it, or measure once and animate a
  transform.
- Aim for the screen's own rate. At 60 Hz each frame has about 16 ms, and at 120 Hz about 8. Film's 24
  frames a second is not a target for an interface, where direct movement at that rate looks rough.
- Add `will-change` only where you saw a problem, and remove it afterwards.
- Do not write to the DOM on every scroll event. Use `IntersectionObserver` for "has it arrived" and
  scroll driven CSS for "how far along".
- Test on a mid range phone, or with the processor slowed in the browser tools.

## Reduced motion

`prefers-reduced-motion: reduce` means less movement, not a broken page. Remove travel, scaling,
parallax, spinning and bounce. Keep the result, and keep short fades and colour changes that
explain a change.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

That block is a safety net, not a design. It can freeze a loader on a frame that means nothing and
it does not reach animation made in script. So also:

- Give each effect its own calm version, such as a fade in place of a slide.
- Make content visible by default. Hide it for an entrance only when motion is allowed and the script
  is running, so nobody is left with an empty page.
- In script, check `matchMedia('(prefers-reduced-motion: reduce)')` and listen for changes.

## Browser support

Checked in December 2026 on MDN, web.dev and the web features explorer. Look again before relying
on the newer ones. Users with older devices take years to catch up.

| Feature | State | Without it |
|---|---|---|
| `linear()` easing | Works widely | A bezier with one overshoot |
| `@property` | Every main browser since July 2024 | The value jumps and does not animate |
| `@starting-style` and `allow-discrete` | Every main browser since August 2024 | It appears with no entrance |
| `overlay` transition | Chromium browsers only | A top layer element may drop behind the page while it leaves |
| View transitions in one page | Every main browser since October 2025 | Check that the function exists, then update without it |
| View transitions between pages | Every main browser since December 2026, so many visitors lack it | An ordinary page load |
| Scroll driven animation | Every main browser since October 2026, so many visitors lack it | Wrap in `@supports (animation-timeline: view())` and leave content visible |
| Animating to `height: auto` with `interpolate-size` | Chromium browsers only | It opens at once, or use a grid row from `0fr` to `1fr` |
