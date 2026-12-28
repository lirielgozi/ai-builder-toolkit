# Snippet catalogue

Find the need, read "when not", then open that one file. Paths are under `snippets/`. Each file has a
comment with its own advice, one style block, the markup and sometimes a script. Shared values live in
`snippets/tokens.css`, and `snippets/CONTRACT.md` has the rules the files follow.

`demo/index.html` shows them all, which helps a user choose. A real page needs only a few: see the
motion decision guide in `SKILL.md`. **Signature** marks the ones that count as the single big moment
of a screen.

Contents: [Before you ship a copy](#before-you-ship-a-copy) · [Numbers](#numbers) · [Specials](#specials) · [Buttons](#buttons) · [Controls](#controls) · [Surfaces](#surfaces) · [App screens](#app-screens) · [Feedback](#feedback) ·
[Entrances](#entrances) · [Page](#page) · [Loops](#loops) · [Craft](#craft)

## Before you ship a copy

The files are written to run side by side in a demo. Change these parts in real use:

| Snippet | What to change |
|---|---|
| `hold-to-confirm`, `send-anticipation` | They put themselves back after about 2 seconds so a visitor can try again. Remove that timer, and let the real result decide what shows next |
| `upload-morph`, `confetti-finish` | Their progress is a timer pretending to work. Drive it from the real job, and celebrate only once that has succeeded |
| `tab-glide`, `featured-plan` and the craft switches | They use a fixed radio `name`. Give each copy its own, or two on one page will control each other |
| `rubber-band` | A touch that starts on it cannot scroll the page (`touch-action: none`). Keep it small, or limit it to one direction |
| `bento-reflow` | Part 3 of its styles and the demo frame part of its script only serve the resizable frame. Take the grid, the tiles and the `glide` function. Its cloth colours also use a fixed radio `name` |
| `error-shake` | Its rule for a valid reference is made up. Put your own check and words there, and let the server have the last word |
| `forgiving-date` | It reads English month and day names, and a date without a year becomes the next one. For birthdays ask for the year. Send the hidden field, which needs a `name` |
| `card-flip` | The button and the two sides are one thing. Keep `inert` on the hidden side, above all if a side holds links |
| `stepper-roll` | The price, the range and the words are samples. Let the server work out the total that is charged |
| `price-drop` | The code always works here. Check it on the server, take both prices from there, and strike only a price that was really charged |
| `total-update` | The figures are made up. Call `update` with your own number when the answer arrives, and show an error if it does not |
| `count-up`, `big-count`, `progress-count`, `ring-count` | The figures and the jobs are samples. Start the movement when the real action has finished, and take the number from its result |
| `countdown-ring`, `stopwatch` | They are for people, not for proof. If a limit matters, keep the time on the server |
| `scoreboard-point`, `bell-badge`, `calendar-page` | The names, counts and dates are samples. Save each change, and put the old value back if saving fails |
| `dice-roll`, `slot-machine`, `scramble-number`, `stagger-digits` | The result is a toy. If anything is won or lost, let the server choose it before the movement starts |
| `app-sidebar` | The pages and counts are samples, and the script stops each link so the demo stays put. Take out that part, let the server or router set `aria-current`, and save the open groups and the rail so the next page starts the same |
| `check-pop` | It is a checkbox for one item, not a success screen |
| `highlight-outside` | It draws the bar with `::before`. On a `tr` that adds a cell and breaks the columns, so give the row's cells a background instead |

## Numbers

The rules behind these are under numbers that change in `motion.md`. Most start from something a person did. For a
count beside a like, see `like-roll` in Feedback.

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| Show that a price went down | `price-drop` | `numbers/price-drop.html` | A code, a membership or a sale that really lowers the price in view | An earlier price that was not truly charged |
| A quantity whose digits roll | `stepper-roll` | `numbers/stepper-roll.html` | Small amounts changed a step at a time: tickets, seats, items in a cart | Large numbers or exact amounts, which want a plain field |
| Show what fresh data changed | `total-update` | `numbers/total-update.html` | A key figure that someone refreshes now and then | Count ups on scroll, balances, checkout totals, or figures that change every second |
| Change one day at a time | `calendar-page` | `numbers/calendar-page.html` | A daily note, a menu or the days to an event | Picking a date weeks away, which wants a date field |
| A reading with a clear range | `gauge-spring` | `numbers/gauge-spring.html` | Power, pressure or speed, where a needle feels natural | Money, medical values and alarms. The needle passes the target before it settles |
| A few groups seen in two ways | `bar-labels` | `numbers/bar-labels.html` | Weekday and weekend, this year and last | More than six bars, values below zero, or growing on scroll |
| Something new has arrived | `bell-badge` | `numbers/bell-badge.html` | A new message while the bell is on screen | Swinging again and again, or anything urgent, which needs words |
| Add a point to a score | `scoreboard-point` | `numbers/scoreboard-point.html` | A score kept by hand, or a match where points are rare | Fast scores, more than two sides, or money dressed up as a game |
| A short wait the person started | `countdown-ring` | `numbers/countdown-ring.html` | An exercise, a photo timer, a cooking step | Pressure to buy, or a limit with no way to ask for more time |
| Reward a count someone just raised | `number-pop` | `numbers/number-pop.html` | A stamp, a point, an item added | Counts that change by themselves, and prices. The digit is gone for a moment |
| A small number that moves one step | `flip-card` | `numbers/flip-card.html` | A day, a round or a lesson | Long numbers, prices, or jumps by a lot |
| A trend beside its latest value | `sparkline-update` | `numbers/sparkline-update.html` | Switching the place, the person or the period | Exact points, which need a chart with axes, or data that arrives every second |
| An average rating that changes | `star-rating` | `numbers/star-rating.html` | Choosing another period, version or place | Ratings you made up, or an average without the number of votes |
| One share of a known whole | `ring-count` | `numbers/ring-count.html` | Storage, a quota or a goal after an action | Comparing several values, or shares that can pass 100 percent |
| A result count after a filter | `count-up` | `numbers/count-up.html` | Showing how far a filter cuts the list | On scroll or on page load. Prices and balances should just change |
| A large total that jumps after an action | `big-count` | `numbers/big-count.html` | An import or a merge that has really finished | On scroll or on page load, invented totals, and money |
| Work that moves in known steps | `progress-count` | `numbers/progress-count.html` | A backup, an import or a setup list | Work of unknown length, or waits under a second |

## Specials

Playful numbers for games, posters, launch pages and fun moments. Most hide the number or pass through false values while they
run, so **never use them for prices, balances or live data.** One on a screen is enough.

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| Roll one of six | `dice-roll` | `specials/dice-roll.html` | A turn in a board game, or a playful pick | Real choices with a cost |
| Reels that stop one by one | `slot-machine` | `specials/slot-machine.html` | A toy number or a puzzle code, where the wait is the fun | Anything people must read at once |
| A number built from dots. **Signature** | `particle-number` | `specials/particle-number.html` | A level, a sector or a poster, once in a while | Often, or where the number must stay readable |
| A score that runs up | `seven-segment` | `specials/seven-segment.html` | An arcade score after a hit | Real totals. It passes through numbers that were never true |
| See tens and ones | `abacus` | `specials/abacus.html` | Counting games and early maths | Numbers over 99, or quick reading |
| Time a round | `stopwatch` | `specials/stopwatch.html` | A round, a stretch or a plank | Any limit that matters. The time is lost when the page closes |
| A code that locks digit by digit | `scramble-number` | `specials/scramble-number.html` | A secret code in a game, or an event poster | Order numbers. For a second the digits are not true |
| Wheels that carry over | `odometer` | `specials/odometer.html` | A road trip page, or a distance just covered | Real readings. The wheels show wrong numbers while they turn |
| Ride past the floors between | `elevator-floors` | `specials/elevator-floors.html` | Levels in a game, a building tour, a playful menu with an order | Jumps people make often |
| Count by hand | `tally-marks` | `specials/tally-marks.html` | Rounds won, or a habit, up to about 25 | Big counts |
| Turn to a digit | `dial-turn` | `specials/dial-turn.html` | A safe or a lock in a puzzle game | Entering a real number. Typing is quicker |
| A sign that switches its dots | `dot-matrix` | `specials/dot-matrix.html` | A travel page or an event sign with two digits | Real departure times |
| Show speed or force | `motion-blur` | `specials/motion-blur.html` | Speed, power or level in a game | Numbers that change all the time |
| A fresh number, digit by digit | `stagger-digits` | `specials/stagger-digits.html` | A raffle ticket or a room code for a party game | Showing which digits changed, since every digit leaves |
| Compare sizes on a scale | `ruler-slide` | `specials/ruler-slide.html` | A museum page, a kids app, a poster | Exact input, which wants a field or a slider |
| Correct a guess | `retype-number` | `specials/retype-number.html` | A quiz that shows the answer | Figures people act on. Half typed numbers look real |

## Buttons

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| A main button that feels like an object | `lit-button` | `buttons/lit-button.html` | The one main action on a page | Rows of equal buttons, toolbars, flat or printed styles |
| Guard a destructive action | `hold-to-confirm` | `buttons/hold-to-confirm.html` | Deleting something that is hard to get back | Everyday actions, or where Undo is possible |
| A button that leans toward the pointer. **Signature** | `magnetic-button` | `buttons/magnetic-button.html` | One call to action with space around it, on a page made to explore | Forms, dense tools, touch only products |
| Upload, progress and result in one place | `upload-morph` | `buttons/upload-morph.html` | Work of one to ten seconds that ends in something to open | Instant actions, or uploads that go on in the background |
| Confirm a copy | `copy-swap` | `buttons/copy-swap.html` | Small actions repeated all day | Rare, important moments |
| A send that has a little weight | `send-anticipation` | `buttons/send-anticipation.html` | Sending something the person wrote | Fast chat |
| Mark a rare success | `publish-shine` | `buttons/publish-shine.html` | Publish, launch, go live | Save, copy, anything done daily |

## Controls

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| On and off | `toggle-squash` | `controls/toggle-squash.html` | A setting that applies at once | A choice that waits for Save. Use a checkbox |
| Switch between a few views | `tab-glide` | `controls/tab-glide.html` | Two to five views of one thing | Main navigation, or labels of very different lengths |
| Search in a tight header | `search-expand` | `controls/search-expand.html` | Search that is used now and then | Pages where search is the main way in |
| A slider with a live value | `slider-tilt` | `controls/slider-tilt.html` | One playful number, such as a budget | Technical sliders in rows, or exact entry |
| A date typed any way people like | `forgiving-date` | `controls/forgiving-date.html` | Dates people know or copy: a birthday, a delivery, an invoice | Picking a free day, which wants a calendar. Passwords and amounts of money |
| A clear focus ring | `focus-ring` | `controls/focus-ring.html` | Every control on every page | Never leave it out |

## Surfaces

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| A menu that belongs to its button | `origin-menu` | `surfaces/origin-menu.html` | Menus, popovers and pickers | Centred dialogs |
| Focus on one question | `dialog-staging` | `surfaces/dialog-staging.html` | A short decision before going on | Long forms, or news nobody asked for |
| A panel that can change its mind | `side-panel` | `surfaces/side-panel.html` | Navigation or filters on small screens | Wide screens with room to keep it open |
| Recommend one option | `featured-plan` | `surfaces/featured-plan.html` | Three or four options where one suits most people | Options that are equal, or hiding the cheap one |
| Show the back of a thing | `card-flip` | `surfaces/card-flip.html` | A ticket, a membership card, a flash card | Feature tiles that turn on hover, or details people compare |
| Resistance at the end of a drag | `rubber-band` | `surfaces/rubber-band.html` | Sheets, drawers and canvases you drag yourself | Normal scrolling, which phones already handle |

## App screens

The rules behind this one are under app screens and dashboards in `layout-and-type.md`.

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| The main menu of an app, with groups and an icon rail | `app-sidebar` | `screens/app-sidebar.html` | Five pages or more that people move between all day | A small site, which wants links at the top, or a phone, where `side-panel` leaves the page its full width |

## Feedback

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| A like worth remembering. **Signature** | `liquid-heart` | `feedback/liquid-heart.html` | A rare, fond moment. It fills with red and ends in small heart fireworks | Feeds, and anything people do every day |
| A like with a count | `like-roll` | `feedback/like-roll.html` | Lists, posts and comments | Counts that change by themselves all the time |
| Keep something for later | `save-sparkle` | `feedback/save-sparkle.html` | Saving one recipe, place or article from its own card | Every row of a list, or saving a document |
| Refuse a wrong value | `error-shake` | `feedback/error-shake.html` | A short form sent with a value that cannot work | While someone types, or errors that are not theirs |
| A small "done" | `check-pop` | `feedback/check-pop.html` | A finished step or a completed task | Every row of a long checklist |
| Show where an item went | `cart-arc` | `feedback/cart-arc.html` | Adding to a cart or list that is visible on screen | When the target is hidden or far down the page |
| Celebrate the end. **Signature** | `confetti-finish` | `feedback/confetti-finish.html` | The end of something long, once it has really succeeded. Paper from two sides that flutters down | Routine saves, payments of bills, sad or serious topics |
| Say it is gone and offer it back | `undo-toast` | `feedback/undo-toast.html` | Deleting or archiving one thing that can come back | Errors, or news people must not miss |
| Loading that does not jump | `skeleton-handoff` | `feedback/skeleton-handoff.html` | Content whose shape is known | Waits so short that it only flashes |
| Results that feel instant | `fast-search` | `feedback/fast-search.html` | Search or filters over data you can cache | As a way to hide a slow server |

## Entrances

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| A short list arriving | `stagger-list` | `entrances/stagger-list.html` | Up to about eight items, the first time they show | Long lists, or every time a page is visited |
| One card arriving with some life | `follow-through` | `entrances/follow-through.html` | A notice or an invitation | Rows of cards |
| Something revealed by scrolling | `scroll-reveal` | `entrances/scroll-reveal.html` | One picture or diagram that explains itself in steps | Every section. That is one of the tells |

## Page

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| Change theme with a sweep | `theme-wipe` | `page/theme-wipe.html` | A theme switch the user presses | Automatic changes, or first load |
| A row that runs off the side | `masked-carousel` | `page/masked-carousel.html` | Things to browse, where missing some is fine | Anything everyone must see |
| Unequal tiles that rearrange with the width | `bento-reflow` | `page/bento-reflow.html` | Truly different things on one screen, such as a picture, prices, a map and a date, where one clearly leads | Equal points in equal boxes. Bento is itself a common generated look |

For `bento-reflow`, the CSS that matters is the map of areas. Each tile gets one `grid-area` name and the
widths only redraw the map. All four maps read in the order of the source:

```css
.screen { container-type: inline-size; }
.grid { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "lead" "cloth" "price" "class" "wind" "hours" "repair" "map" "tail"; }
@container (width >= 480px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-areas: "lead lead" "lead lead" "cloth price" "class price" "wind hours" "repair map" "tail tail"; } }
@container (width >= 768px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-areas: "lead lead cloth" "lead lead price" "class wind price" "hours repair map" "tail tail tail"; } }
@container (width >= 1024px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-areas: "lead lead cloth price" "lead lead class price" "lead lead wind hours" "repair map tail tail"; } }
```

The rows also need a height, because the tiles are size containers. The glide is optional: without the
script the tiles jump to the same places.

## Loops

Eight small designs in each file, each between its own comments, such as `/* Sweep: start */` and
`/* Sweep: end */`. Lift that one item with its markup and keyframes, and leave the other seven. Run it
only while something is really going on, and use the same one everywhere in a product.

| Need | Slug | Path | When to use | When not |
|---|---|---|---|---|
| A wait of unknown length | `loaders` | `loops/loaders.html` | One to ten seconds | Known progress, which wants a bar |
| A tiny wait | `dots` | `loops/dots.html` | Inside a button, a chat bubble or a cell | A whole screen |
| A live state | `pulses` | `loops/pulses.html` | Recording, on air, a new pin on a map | More than one or two per screen |
| Playful weight | `balls` | `loops/balls.html` | Empty states, games, products for children | Payments, health, work tools |
| A kind of time | `time` | `loops/time.html` | Scheduling, reminders, expiry | Showing real progress |
| A device at work | `signals` | `loops/signals.html` | Searching, pairing, casting | Once it is connected. Stop on the still state |
| An icon that comes alive | `icons` | `loops/icons.html` | One icon, on hover or while it is the subject | Toolbars, or next to text people must read |

## Craft

Before and after pairs. The lines that matter are here, so there is no need to dig them out of the demo
code. Open a file only to show a user why the change matters.

| Need | Slug | Path | The lines that matter | When to use | When not |
|---|---|---|---|---|---|
| Nested corners that fit | `concentric-radius` | `craft/concentric-radius.html` | `border-radius: max(0px, calc(var(--outer) - var(--pad)))` | A rounded box inside another | A gap larger than the outer radius |
| Borders for any surface | `alpha-borders` | `craft/alpha-borders.html` | `border-color: light-dark(rgb(0 0 0 / .14), rgb(255 255 255 / .2))` | Cards and dividers on several backgrounds | The only outline of a form field |
| Colours of equal weight | `oklch-palette` | `craft/oklch-palette.html` | `background: oklch(76% .125 var(--h))` | Tags, categories, calendars | Sets that must work without colour. Add labels |
| A gradient with a clean middle | `oklch-gradient` | `craft/oklch-gradient.html` | `linear-gradient(90deg in oklch, var(--a), var(--b))` | Two strong colours far apart | When the hues in between are unwelcome. Use `in oklab` |
| Atmosphere without a photo | `grain-gradient` | `craft/grain-gradient.html` | `radial-gradient(128% 106% at 82% -14% in oklab, pale 30%, middle 54%, deeper 75%, deep)` under a faint still noise tile | One poster, cover or first screen | Behind long text, or where a flat colour says it |
| Icons that match the text | `icon-weight` | `craft/icon-weight.html` | `stroke-width: 2.5` in place of `1`, tuned to the letter stems | Line icons beside words | Filled icons |
| Height in dark mode | `dark-elevation` | `craft/dark-elevation.html` | `--page: oklch(15% .01 var(--h)); --card: oklch(22% .01 var(--h)); --menu: oklch(30% .01 var(--h))` | Cards, menus and dialogs on dark | Light themes |
| Product photos without white boxes | `multiply-photos` | `craft/multiply-photos.html` | `mix-blend-mode: multiply` on the `img` | Pictures on white, over a light surface | Dark or strongly coloured surfaces |
| A fade with no visible edge | `eased-scrim` | `craft/eased-scrim.html` | `linear-gradient(rgb(0 0 0 / .8), rgb(0 0 0 / .54) 34%, rgb(0 0 0 / .22) 61%, rgb(0 0 0 / .08) 80%, transparent)` | Text over the calm part of a photo | Text over a busy picture. Use a solid panel |
| Greys that belong together | `one-hue-neutrals` | `craft/one-hue-neutrals.html` | `--muted: oklch(50% .02 var(--h)); --line: oklch(88% .01 var(--h))` | The start of any palette | Meaning colours and the accent |
| Shadows that look clean | `tinted-shadow` | `craft/tinted-shadow.html` | `--tint: rgb(150 30 0 / .62)` on orange, then `box-shadow: 0 2px 3px var(--tint), 0 14px 22px var(--tint)` | Cards and buttons on a coloured surface | Dark themes, where lighter surfaces work better |
| A highlight that moves no text | `highlight-outside` | `craft/highlight-outside.html` | `padding-inline: 12px; margin-inline: -12px` | Current and hovered rows | Lists that touch the edge of the screen |
| Quotes with a straight edge | `hanging-quote` | `craft/hanging-quote.html` | `text-indent: -.5em` | Pull quotes and large quotations | Layouts with no margin to hang into |
| Fade a stack as one | `group-fade` | `craft/group-fade.html` | `.stack { opacity: .5 }` on the parent, none on the children | Overlapping faces or cards | Items that do not touch |
| A tidy card | `alignment-edges` | `craft/alignment-edges.html` | `grid-template-columns: 20px 1fr` for icon rows, one left edge for the rest | Any block that mixes a logo, text and a button | A second edge that has a meaning is fine |
| Say that something is urgent | `urgency-words` | `craft/urgency-words.html` | Markup, not CSS: an icon, "9 days late" and a "Pay now" button | Late payments, failed uploads, expiry | Things that are not urgent |
| Long numbers people can check | `grouped-digits` | `craft/grouped-digits.html` | Gaps drawn with `translate` between spans, no spaces in the text, and `copy` gives plain digits | Card, phone, account and tracking numbers | Sums, which want a thousands separator |
| Choose a curve | `easing-compare` | `craft/easing-compare.html` | `transition-timing-function: cubic-bezier(.22, 1, .36, 1)` | Deciding, or explaining a choice | On a finished page |
| Choose a duration | `duration-compare` | `craft/duration-compare.html` | `transition-duration: 300ms` | Deciding, or explaining a choice | On a finished page |
