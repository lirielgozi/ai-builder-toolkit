---
name: mobile-craft
description: Designs, builds and polishes phone app screens that feel native on iOS and Android instead of like a shrunken website. Knows the patterns by name (tab bar, bottom sheet, action sheet, swipe actions, snackbar with Undo, haptics, HUD, Live Activity, Dynamic Island, jiggle mode, shake to undo), picks the right one and builds it with states, gestures, timing and accessibility. Use it for any app opened from a home screen, in Expo, React Native, SwiftUI, Jetpack Compose, Flutter or an installed web app, and for "design my app", "make my app feel native", "it looks like a website in an app", "add pull to refresh", "the keyboard covers the field", "it is cut off by the notch", onboarding, permission questions, one time codes, offline states, a schedule or calendar screen or a Hebrew right to left app, even if nobody says the word mobile. Not for websites opened in a browser, also on a phone, web dashboards, home screen widgets, store listings or app logic.
---

# Mobile craft

A phone app feels wrong long before anyone can say why. The button sits under the home bar, Back does nothing,
the keyboard hides the field, and a deleted row is gone for good. This skill has two halves. The first is
**structure**: what the places are, what one screen is for, what the platform already does. The second is
**feedback**: the right pattern, by its real name, with its states, its timing and a visible way to do the same
thing. Do them in that order.

**Is this the right skill?** An app someone opens from a home screen belongs here. A page someone opens in a
browser belongs to `ui-craft`, also when the browser is on a phone.

## What is in this skill

| File | What it holds | Its moment |
|---|---|---|
| `references/patterns.md` | 18 patterns with their names on iOS and Android, when to use each and when not, timing, reduced motion, screen reader, and what a website or Expo Go can do. A chooser and the lookalikes come first | Whenever something must answer, ask, warn or keep running |
| `references/layout-and-navigation.md` | Choosing places, tabs, stack and sheets, reach, safe areas, rows, density, list and detail screens, tablets and folding phones | A new app or a new screen, or one that looks cluttered |
| `references/forms-and-keyboard.md` | Fields, keyboards, codes, errors, sign in, first run | Any screen where people type, or meet the app for the first time |
| `references/gestures-motion-haptics.md` | Gestures with their visible twins, thresholds, movement, vibration | When something is dragged, swiped, held or shaken |
| `references/accessibility-and-rtl.md` | Large text, VoiceOver and TalkBack, reduced motion, right to left and Hebrew | Every real app, before it is called done. First, for a right to left app |
| `references/platforms.md` | Where iOS and Android differ, the two current looks, component names for SwiftUI, Compose and Flutter | When the target is native, or both platforms |
| `examples/expo/` | A recipe for each pattern, in Expo and React Native, typechecked and bundled. Start at its `README.md` | Building in Expo or React Native |
| `examples/web/` | The same for an installed web app, in plain HTML, CSS and script. Start at its `README.md` | Building a web app for the home screen |
| `demo/index.html` | The 18 patterns, ten tab bar looks and one screen cleaned up step by step, on drawn phones | When the user wants to see and choose |

**Do not read it all.** For one pattern, read its entry in `patterns.md` and its recipe, with the files that
recipe imports. A new screen also needs `layout-and-navigation.md`. Open the others when their moment comes.

For SwiftUI, Jetpack Compose and Flutter there is **no sample code** here, only the right component names. Say so,
write it from the current official docs, and compile it.

## The rules that matter most

- **The project's own system wins.** If it has components, tokens or a library, use them, and take the behaviour
  from here.
- **Take the system part first.** The real tab bar, sheet, switch, picker, alert and back gesture bring insets,
  large text, screen reader support and the current look with them. Draw your own only for your own content.
- **Every hidden gesture has a visible twin.** Swipe, hold, pull and shake are shortcuts and never the only way.
- **Undo beats "Are you sure?"** Remove at once, offer Undo, and delete for real when the chance has passed. Ask
  first only when it cannot be undone.
- **Never invent proof or progress.** No made up numbers, reviews or people, and no bar that only pretends.
- **Keep the scope that was asked for.** Name the other things you noticed and leave them alone.
- **Say what was not tried.** A browser at phone size is not a phone. If there was no device or simulator, say it
  plainly and list what to try by hand.

## Numbers to build with

| What | iOS | Android | Installed web app |
|---|---|---|---|
| Touch target | 44 by 44 pt | 48 by 48 dp | At least 24 by 24 px, aim for 44 |
| Space between targets | About 12 pt around shapes, 24 pt around bare icons | 8 dp or more | Room for a finger between them |
| Reading text | 17 pt, never under 11 | 16 sp, never under 12 for body text | 16 px or more, or iPhones may zoom in on a field |
| Text people can enlarge | Body grows from 17 to 53 pt | To 200 percent | To 200 percent |
| Contrast | 4.5 to 1 for normal text, 3 to 1 for large | 4.5 to 1, and 3 to 1 for icons | The same as Android |
| Main places | A few, five at most | Three to five | Three to five |

For shared code use 48 high targets with 8 between them. That satisfies both platforms. Never write a bar height
or a notch size into the code. Read the insets.

## Workflow for an app or a screen

### 1. Learn the subject and the stack

Who opens it, where they are standing, how often, and the one thing they came for. Read the repository: Expo or
bare, which SDK, which navigation, which components, which languages. Expo Go cannot run everything, so find out now
whether there is a development build. Ask the user only for what you cannot find and cannot safely assume.

### 2. Take a stance and a look

Say in two or three lines which platforms it is for, what follows the system and what is its own. Then the look:
one colour from the subject, one picture or live piece that could belong to nobody else, one typeface for titles
if the brand has one, and the system font for reading. Both themes, unless the project has only one. If `ui-craft` is installed, its
`references/direction.md` goes deeper.

> **Ferry times for one island.** For both platforms. System bars, sheets and text. Its own: a wide strip with
> the next three boats and the sea state, in deep teal. Opens on the next boat from where you are.

### 3. Map the places before any screen

List the two to five places, what opens from each and what Back does there. One task is one screen without a bar.
`layout-and-navigation.md` has the table.

### 4. Write the real content

Real words, a long name, one item, none, many, a missing picture. Placeholder data hides every problem.

### 5. Pick the patterns by name

For each thing that must answer, ask, warn or run, use the chooser at the top of `patterns.md`. Two patterns for
one event is one too many. For a tab bar with a style of its own, see "Tab bar looks" there. Name them in your
reply, because the name is how the user can ask for a change.

### 6. Build one screen completely

Take the recipe for the stack. Finish the first screen with loading, empty, error, offline, large text, dark and
keyboard open before starting the second. The others then copy a screen that works.

### 7. Look at it as a phone

Small phone, large phone, dark, largest text, keyboard open, landscape, and right to left if a language needs it.
Then once each with reduced motion and with the screen reader. Use a device or simulator when there is one. If
there is none, a browser at 390 px and 320 px still finds layout faults, and you say what it cannot show.

## Workflow for "make it feel native"

1. **Look first**, on a device if possible. Walk the main task and note each place that hesitates or surprises.
2. **Fix in this order:** insets and keyboard, Back, touch targets, system parts instead of web ones, missing
   states, feedback and Undo, then movement. The first three cause most of the "website in an app" feeling.
3. **Keep behaviour the same.** Do not rename or rewire features while restyling.
4. **Compare before and after** and say what changed and why.

## Signs of an AI made app, and what to do instead

One alone proves nothing. Several together read as generated, or as a website in a box.

| Sign | Do instead |
|---|---|
| A website header with a logo and a menu icon | A screen title, and tabs if there are three to five places |
| A slogan and a picture on top | Open on the person's own content or the first real task |
| Greeting, avatar, bell, gradient card, four round shortcuts | Start with the thing this app knows and others do not |
| Everything in a rounded card with a shadow | Plain rows on one surface. A card only for a separate thing |
| Three large items on a screen | A list with real density and 16 margins |
| A big glowing plus in the middle of the tab bar | Real places only. The action goes in the toolbar or a floating button. Only an app that is mostly for making things may use `center-action` |
| Dots on every day, a coloured stripe on every card | A mark only where it means something, with a word |
| The same date in the calendar, the heading and each row | Say it once |
| Tab icons without words | Labels stay on. `label-reveal` only for a few icons everybody knows |
| Blurred glass on cards and lists | Glass only on the bars and controls that float over content |
| Small grey text everywhere | Reading size for content, one step smaller for the rest |
| Fixed heights that cut large text | Minimum heights, and rows that stack |
| Buttons under the home bar, a field under the keyboard | Read the insets, handle the keyboard on every form |
| A pop up in the middle for everything | A sheet, an edit in place, or Undo |
| A toast for errors | The error where it happened, with a way on |
| Three slides, then sign up, then notifications | Something to do first. Ask when it is needed |
| A spinner on every screen | Saved content first, then a quiet refresh |
| iPhone switches and chevrons on Android, or the reverse | System parts for system things |
| Rows that fade up each time | Content is simply there |
| Vibration on every tap | Only for a result, a snap or a refusal |
| Purple gradient, or the look of the last app you made | A colour from this subject |

## When iOS and Android should differ

**Follow each platform for** back, tab bar, sheets, alerts, menus, pickers, sharing, text selection, permission
questions, switches, reading font and vibration. **Keep your own for** colour, pictures, words, title font and the
one screen that is the reason for the app. One shared design is fine when the brand leads, as long as back, text
size, insets and permissions still follow the platform. The full table is in `references/platforms.md`.

## Final checklist

- [ ] The first screen shows something useful, and says what this app is
- [ ] Back works everywhere, by gesture and by button, and lists keep their place
- [ ] Nothing sits under a notch, a home bar, a gesture area or the keyboard
- [ ] Targets are 44 or 48, and the main action works for either hand
- [ ] Every gesture has a visible twin, and every deletion has Undo or a question
- [ ] Loading, empty, error and offline exist on every screen with data
- [ ] Largest text: nothing cut, nothing hidden
- [ ] Each control has a name, a role and a state. Messages are announced
- [ ] Reduced motion still shows every result
- [ ] Permission is asked from a control the person pressed, and "no" leaves a working app
- [ ] Both themes were looked at. Right to left was looked at if a language needs it
- [ ] The user was told what was tested, on what, and what was not
