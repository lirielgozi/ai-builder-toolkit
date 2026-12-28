---
name: ui-craft
description: Designs, builds and polishes the look and feel of websites and web apps so they read as the work of a skilled designer and not as AI output. Covers choosing a direction from the subject, type, colour, layout, component states, accessibility and motion, with a library of ready HTML and CSS effects and an audit script. Use it whenever the user builds or restyles a landing page, website, dashboard, web app screen, form or single component that opens in a browser, in plain HTML, React, Vue, Svelte or Tailwind, and whenever they say things like "make my site not look AI", "it looks vibe coded", "it looks generic", "polish the UI", "make it look professional", "add animations", "make this button feel better", "the dark mode looks off" or "it feels cheap", even if they never say the word design. Not for phone apps opened from a home screen, such as Expo, SwiftUI or Flutter (mobile-craft), README files, infographic or social images, charts and data graphics, or slide decks.
---

# UI craft

A page looks generated when nobody made a decision about it. The purple gradient, the three icon
cards and the fade on every section are what appears when no one chose anything else. So this
skill has two halves. The first is a **direction**, a few specific choices that come from the
subject. The second is **craft**, the small details of colour, spacing, states and motion that
carry the direction through. Craft without a direction gives a very smooth generic page, so do
them in that order.

## What is in this skill

| File | What it holds | Its moment |
|---|---|---|
| `references/direction.md` | Choosing a look from the subject, type pairing, palette, layout, pictures, copy, six worked examples | Step 2, for a new page or an "it looks generic" request |
| `references/layout-and-type.md` | Alignment, spacing, radius, type details, app screens and dashboards, phone layouts, viewport units | When building a dashboard or an app screen, or when a layout feels untidy or breaks on a phone |
| `references/color-and-depth.md` | OKLCH, one hue neutrals, borders, shadows, dark mode, gradients, photos | When colour, depth, contrast or dark mode needs work |
| `references/components-and-states.md` | Every state of every control, forms, touch targets, destructive actions, accessibility | Step 5, when there are forms, dialogs or data |
| `references/motion.md` | Durations, easing, springs, interruption, numbers that change, stagger, performance, reduced motion | When writing motion that no snippet covers, or when a number changes on screen |
| `references/snippets.md` | The catalogue of effects: numbers, specials, buttons, controls, surfaces, app screens, feedback, entrances, page, loops and craft, each with when to use it and when not | Step 6, to pick a file |
| `snippets/<group>/<slug>.html` | One working effect per file, with `tokens.css` holding the shared values | Open only the file you picked |
| `demo/index.html` | Every snippet on one page | When the user wants to see and choose |
| `scripts/audit_ui.py` | Finds common tells and gaps in the code | Step 8 |

An app that people open from a phone's home screen belongs to the `mobile-craft` skill. A website or a web app
in a browser stays here, also on a phone.

**Do not read it all.** A new page usually needs `direction.md`, plus `components-and-states.md` if it
has a form or other controls. A dashboard or app screen also needs "App screens and dashboards" in
`layout-and-type.md`. A polish job usually needs only the one file about what looks wrong.
Open `snippets.md` once you know what should move, and the others when a question comes up.

## The rules that matter most

- **The project's own design system wins.** If it has tokens, components or a brand guide, use
  them, even where this skill would choose otherwise. One consistent system beats a better button
  that matches nothing.
- **Do not turn one new look into the new default.** The silver and cobalt palette in `tokens.css`
  and the demo is an example, there so the snippets run. Never carry it into a project by habit.
  The same goes for the worked examples in `direction.md`, and for whatever you made last time.
- **Never invent proof.** No made up numbers, customer names, logos, reviews or awards. If a
  claim has no proof yet, leave it out of the page and list it for the user in your reply. For a
  product with no customers, see "No customers yet" in `direction.md`.
- **Keep the scope that was asked for.** "Make this button feel better" is one button. Say what
  else you noticed, and leave it alone.
- **Look at the result.** Code that reads well can look wrong. No design work is finished until
  you have seen it rendered.

## Workflow for a new page

### 1. Learn the subject

Find out what the thing is, who comes to the page, and the one action that matters. Read the
repository first: existing styles, tokens, components, logo, photos, copy, framework. Ask the
user only for what you cannot find and cannot safely assume, in one short message.

### 2. Commit to a direction

This step matters most. Read `references/direction.md`, state the direction in two or three lines,
and go on building in the same turn. Stop to ask only when the brand or the subject is truly
unknown. The user can redirect you, and a built page is easier to judge than a description.

> **Tide tables for small harbours.** Looks like a printed almanac: a narrow serif for the times,
> a plain sans for the rest, ink on pale chart paper with one buoy red. The first screen is
> today's tide curve, full width. No cards.

A usable direction names four things: the **type**, the **colour**, **one picture** (a photo,
drawing or live piece of the product that could belong to nobody else) and the **layout idea**.
Test it by swapping in a different company. If it still fits, it is not specific enough, so go
back to the subject.

### 3. Set the tokens

Define the background, surfaces, ink, muted text, line, accent, good, bad, shadow, radius,
spacing steps, type sizes, durations and easings as variables before styling anything. Decide the
dark theme now if there will be one, because it needs its own surface steps and not inverted
colours. Details are in `references/color-and-depth.md`.

### 4. Build structure and content

Write the real words first, then lay them out. Real copy shows where the layout breaks and
placeholder text hides it. Use semantic HTML, a small number of alignment edges, and vary the
sections because their content differs. Set the page title, description, icon, share image and
`lang` now, since a starter template's leftovers are the first thing a visitor sees in a tab.

**Single file or no backend.** Be open about what is not real:

- **Fonts:** in a self-contained file, embed a subset whose licence allows it or use a system stack,
  with no link. Otherwise a hosted font with a good fallback is fine.
- **Share image:** it needs a full public address. Put it on the user's to do list and do not fake one.
- **Data and forms:** mark sample data as sample, and say on the page when sending is only simulated.

### 5. Add the states

Give every control its hover, focus, active, disabled and loading states, and every view that
loads data its empty, loading and error states. Missing states are the clearest sign that nobody
used the thing. Follow `references/components-and-states.md`.

### 6. Add motion last, on a budget

Use the guide below. Motion comes last because it cannot rescue a weak layout, and because it is
easier to judge what needs it once everything is still.

### 7. Look at real screenshots

Capture the page with whatever browser tool is available, at about 390 px and 1440 px wide, in
both themes if there are two. Open the images and check:

- Squint. Is one thing clearly first?
- Does anything wrap, clip, overlap or scroll sideways on the phone? Measure sideways scroll again after
  using the controls, since open menus, long results and errors can widen the page.
- Would someone in this field recognise their own world in it?
- Which part looks most like every other site? Change that part.

Three things fool a screenshot. **Fixed and sticky bars** land in the middle of a full page capture, so
also take one screen at a time before calling it a bug. **Dates** change the page, so freeze the clock
when it shows today, opening hours or a countdown, and try a closed day too. **Tables** look fine from
afar, so zoom in on column edges, highlighted rows and wrapped cells.

Tab through the page with the keyboard and turn on reduced motion once. If you cannot render the
page, say so plainly and list what the user should look at.

### 8. Audit and fix

```bash
python scripts/audit_ui.py path/to/src
```

The path is relative to this skill's folder, so run it by its full path. It reads the code for
common tells and gaps. Each finding is a prompt to look, not a verdict: fix it, or silence it with
the ignore comment that `--help` describes. Then go through the checklist at the end.

## Workflow for polishing an existing page

1. **Look first.** Take screenshots before touching anything, and run the audit.
2. **Find the system it already has**, even if nobody wrote it down: the hues, radii, font sizes
   and spacing that repeat. Polish means fewer values, so merge the near duplicates.
3. **Decide which problem it is.** If the page is sound but rough, go straight to details. If it
   looks like every other site, details will not help. Say so, propose a direction as in step 2
   above. If they asked only for polish, agree on it first, because it changes more than they expect.
4. **Fix in this order**, since each one changes how the next looks: content and hierarchy,
   layout and alignment, type, colour and depth, states, motion.
5. **Keep behaviour the same.** Do not rename, remove or rewire features while restyling.
6. **Compare before and after** at the same sizes, and tell the user what changed and why.

## The tells, and what to do instead

One of these alone proves nothing. Several together read as generated.

| Tell | Do instead |
|---|---|
| Purple to blue gradient | A colour taken from the subject: its material, place, product or season |
| Everything centred | Left aligned text on a shared edge. Centre one short moment at most |
| Three equal cards or a bento grid, each box an icon, a title and two lines | Say which point matters most and give it the room. Try a list, a table, one large example or plain prose |
| Small badge above the headline | Delete it, unless it carries news someone would act on |
| Vague slogan, above all a pair of short sentences such as "Build faster. Ship smarter." | One full sentence: what it does, for whom, in words a customer would use |
| Invented numbers and testimonials | Real ones, or none. Show the product working |
| Same radius and shadow on everything | A radius that follows nesting, and shadow only on things that float |
| Glass cards and blurred blobs | Solid surfaces. Blur only when content really passes behind |
| Greys from several families | Every neutral tinted toward one hue |
| Emoji as icons | One icon set, one stroke width, or no icon at all |
| Fade up on every section | Sections that are simply there. One entrance on the first screen if it earns it |
| One hover scale on everything | Hover that fits the thing: a link underlines, a row tints, a button lights |
| Missing states | Focus, loading, empty and error, designed and not default |
| The font every template uses, at default sizes | A typeface chosen for this subject, with a real difference between large and small |
| Pills on everything and spaced capital labels everywhere | Plain numbers and words on a shared edge, and labels in sentence case. A pill only for a state someone must notice |
| Same section rhythm down the whole page | Change density and width where the content changes |

Avoiding a tell by reaching for the next fashionable look only makes a newer tell. Cream paper
with a serif and a rust accent is a default too when nothing in the subject asked for it.

## Motion decision guide

Ask in this order and stop at the first "no".

1. **Does the movement tell the user something?** Good reasons: where a thing came from, what just
   changed, that a press was heard, that work is going on. "It feels empty" is not one.
2. **How often will one person see it?** The more often, the less it should move.

   | How often | What it gets | Example |
   |---|---|---|
   | All day long, or from the keyboard | Nothing, or an instant swap | Command menu, list navigation, copy |
   | Several times a session | 100 to 200 ms, small | Toggle, menu, tab, hover |
   | Now and then | 200 to 350 ms | Dialog, side panel, expanding search |
   | Rarely, and it matters | A richer moment, up to about 1 s | Publishing, finishing setup |

3. **Which snippet fits?** Look it up in `references/snippets.md`. If none fits, build from the
   duration and easing table in `references/motion.md`.
4. **Is there already a signature moment on this screen?** Allow one at most: a confetti finish, a
   magnetic button, a liquid heart. Two compete and both lose. The Specials group is playful numbers for games,
   posters and launch pages, and never for prices or live data.

Always: ease out for things arriving, exits quicker than entries, transitions that can be reversed
half way, `transform` and `opacity` before anything else, and a reduced motion version that still
shows the result.

## Using the snippet library

1. Pick from `references/snippets.md`, then open that one file. The comment at the top says when
   to use it and when to avoid it.
2. Copy the style, markup and script. Rename the `uc-` prefix to the project's own naming.
3. Map the variables onto the project's tokens (`--accent`, `--surface`, `--ease-out` and so on).
   If the project has none, bring over the variable names from `tokens.css` and give them this
   project's values, not the ones in the file.
4. Port it to the stack that is there:
   - **React or Vue:** keep the CSS as it is and move the script into an effect that cleans up its
     listeners and frames when the component is removed. Drive state with a class, a data
     attribute or an aria attribute, so the transitions keep working.
   - **Tailwind:** put easings, durations and keyframes in the theme, and use arbitrary values for
     the rest. Leave multi part effects in a small CSS file. It is easier to read than twenty
     utilities.
   - **Projects with a component library:** apply the timing, easing and state changes to the
     existing component. Do not add a second button.
5. **Keep the values that make it work.** The durations, delays, curves, transform origins and
   shadow layers are the effect. Change colours and sizes freely, and change those only on purpose.
6. Keep the accessibility parts: real buttons and inputs, aria state, focus styles and the
   reduced motion block. They are easy to lose in a port.

Never paste many effects onto one page. The demo shows them side by side so that someone can
choose. A real screen usually needs a press state, one menu or dialog transition, one loading
treatment and perhaps one signature moment.

## Final checklist

**Direction**
- [ ] The look comes from the subject and would be wrong for another company
- [ ] The first screen says what this is at first glance. A clever metaphor that needs explaining fails
- [ ] No invented numbers, names, logos or quotes, and no placeholder text

**Detail**
- [ ] Few alignment edges, spacing from one scale, nested corners that follow each other
- [ ] Neutrals share a hue, shadows are tinted, borders work on every surface they sit on
- [ ] Contrast passes in each theme (figures in `color-and-depth.md`)
- [ ] Dark mode was designed and looked at, or there is none

**States**
- [ ] Hover, focus, active, disabled and loading on controls. Empty, loading and error on data
- [ ] Works by keyboard, with a focus ring you can see
- [ ] Nothing is said by colour alone, and destructive actions can be cancelled or undone

**Motion**
- [ ] Every movement has a reason, and there is one signature moment at most
- [ ] Reduced motion was tried and still shows every result

**Delivery**
- [ ] Phone and desktop screenshots were looked at, in each theme
- [ ] Nothing scrolls sideways at 320 px, and button labels stay on one line
- [ ] Title, description, icon, share image and `lang` are real
- [ ] The audit was run, and each finding was fixed or checked
- [ ] The user was told what changed, what was not verified and what they need to supply
