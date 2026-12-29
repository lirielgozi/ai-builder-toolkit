# Patterns by name

The names people use for phone feedback, so that you, the user and the code mean the same thing. Find the need,
read "when not", then open the recipe with the same name.

Recipes: `examples/expo/<slug>.tsx` and `examples/web/<slug>.html`. The exceptions are said in the entry.
Component names for SwiftUI, Compose and Flutter are in `platforms.md`.

**About the times.** Where a platform gives the figure, the entry says so. All others are working judgements.
System parts bring their own timing, so leave it alone.

Contents: [Chooser](#you-want-to-say-this-use-that) · [Lookalikes](#lookalikes) · [Where it can run](#where-it-can-run)

Feedback: [dynamic-island](#dynamic-island) · [live-activity](#live-activity) · [hud](#hud) ·
[action-sheet](#action-sheet) · [swipe-actions](#swipe-actions) · [haptic-feedback](#haptic-feedback) ·
[jiggle-mode](#jiggle-mode) · [symbol-effect](#symbol-effect) · [shake-to-undo](#shake-to-undo)

Core: [tab-bar](#tab-bar) · [bottom-sheet](#bottom-sheet) · [pull-to-refresh](#pull-to-refresh) ·
[undo-snackbar](#undo-snackbar) · [one-time-code](#one-time-code) · [keyboard-form](#keyboard-form) ·
[permission-ask](#permission-ask) · [loading-empty-error-offline](#loading-empty-error-offline) ·
[week-strip](#week-strip)

## You want to say this, use that

| You want to say | Use |
|---|---|
| "I felt your press" | The control's own pressed state. Nothing more |
| "That setting is now on" | The switch itself. Add `hud` only if the change is made far from where it shows |
| "Done, and you can take it back" | `undo-snackbar` |
| "It worked, and it mattered", such as a payment | The result on the screen, plus one `haptic-feedback` |
| "This is on, and stays on", such as a like | A filled icon, with a `symbol-effect` for the moment |
| "Which of these did you mean?" after a press | `action-sheet` |
| "Quick things to do with this row" | `swipe-actions`, with the same in a "more" button |
| "A short task about this screen", such as filters | `bottom-sheet` |
| "Stop. This cannot be undone" | An alert that names the thing and the result |
| "It is running, and you can leave" | `live-activity`, seen in the `dynamic-island` on iPhones that have one |
| "It is running, stay here" | Progress in place |
| "Something happened while you were away" | A notification |
| "You are offline" | A quiet line with the age of what is shown, see `loading-empty-error-offline` |
| "This went wrong" | The error where it happened, with Try again |
| "Arrange these your way" | `jiggle-mode` for a grid, the platform's edit mode for a list |
| "Is there anything newer?" | It refreshes by itself. `pull-to-refresh` is the extra |
| "We need your camera, place or attention" | `permission-ask`, from the control that needs it |
| "Prove it is you" | `one-time-code` |
| "Where am I, where can I go?" | `tab-bar` |
| "What is on, and on which day?" | `week-strip` over the list of that day |

Match the size of the answer to the size of the event. A tap gets a pressed state, a changed setting gets a word, a
running thing gets a place of its own, and only a real decision gets to stop people.

## Lookalikes

| These get mixed up | The difference |
|---|---|
| `hud` and `undo-snackbar` | A HUD has nothing to press and says that a setting changed. A snackbar says that something was done, and carries one action |
| `hud` and `dynamic-island` | The island is a place on some iPhones that the system owns. A HUD is a message. An app cannot put its own HUD in the island |
| `live-activity` and `dynamic-island` | One thing in two places. A Live Activity shows on the Lock Screen of every recent iPhone. The island is its small form on phones that have one. You build one and get both |
| `live-activity` and a notification | An activity is running now and changes in place. A notification is one event. Do not send both for the same news |
| `action-sheet` and a menu | A sheet appears because an action needs a choice. A menu appears because people opened it |
| `action-sheet` and an alert | The sheet offers ways to go on with something the person started. An alert interrupts, for something serious or unexpected |
| `action-sheet` and `bottom-sheet` | The first is a short list of choices that closes on the first press. The second holds real content: filters, details, a small form |
| `undo-snackbar` and an error message | A snackbar leaves by itself. An error must stay until it is solved |
| `jiggle-mode` and a context menu | Holding an icon to arrange many, or holding one item to act on it. Offer one of them per place, not both |
| `symbol-effect` and `haptic-feedback` | One is seen, one is felt. The seen one must be enough alone |
| `tab-bar` and tabs inside a page | The bar moves between places. Tabs or segments show views of the same content |
| `week-strip` and a date picker | The strip chooses which day the list below shows, and stays on the screen. A picker fills in one date in a form, and closes |

## Where it can run

| Slug | Native iOS | Native Android | Expo Go | Expo development build | Web app |
|---|---|---|---|---|---|
| `dynamic-island` | Yes | No such thing | **No** | iPhone only | **No** |
| `live-activity` | Yes | Live Update, near | **No** | iPhone only with `expo-widgets` | **No** |
| `hud` | Your own | Your own | Your own | Your own | Your own, inside the page |
| `action-sheet` | Yes | As a sheet or menu | Yes | Yes | An imitation in a dialog |
| `swipe-actions` | Yes | Yes | Yes | Yes | Yes, by hand |
| `haptic-feedback` | Yes | Yes | Yes | Yes | Chrome on Android only |
| `jiggle-mode` | By hand | By hand | By hand | By hand | By hand |
| `symbol-effect` | Yes | By hand | System effect on iPhone, by hand on Android | The same | By hand |
| `shake-to-undo` | Yes, in text | By hand | By hand | By hand | Not worth it, see the entry |
| `tab-bar` | Yes | Yes | Test it | Yes | By hand |
| `bottom-sheet` | Yes | Yes | Yes | Yes | By hand |
| `pull-to-refresh` | Yes | Yes | Yes | Yes | By hand, when installed |
| `undo-snackbar` | Your own | Yes | Your own | Your own | By hand |
| `one-time-code` | Yes | Yes | Yes | Yes | Yes |
| `keyboard-form` | Yes | Yes | Yes | Yes | Yes |
| `permission-ask` | Yes | Yes | Yes, with limits | Yes | Partly |
| `loading-empty-error-offline` | Yes | Yes | Yes | Yes | Yes |
| `week-strip` | Your own | Your own | Your own | Your own | By hand |

When a stack cannot do it, say so and offer the nearest honest thing. Never draw a fake island at the top of a
website or an app.

---

## dynamic-island

**Plain name:** the black pill around the front camera that grows to show something running.

- **What it is:** the small home of a `live-activity` on iPhones that have it. Three forms: compact, with a bit of
  content on each side of the camera, minimal, a small circle when several things run, and expanded, when people hold it.
- **On iOS:** Dynamic Island. **On Android:** none. The nearest is the status bar chip of a Live Update.
- **Use it when** you already have a Live Activity. You design its three forms, not a new feature.
- **Not when** you want attention, a logo on top of the screen, or a message after a tap.
- **Visible alternative:** the same status inside the app. Many phones have no island.
- **Timing:** the system animates it. Update only when something changed. When the activity ends it leaves the
  island at once.
- **Reduced motion:** the system handles it.
- **Screen reader:** give icons a label. "12 min" alone should say what arrives in 12 minutes.
- **Website or Expo Go:** neither. Native code, or Expo with a development build. Recipe: `examples/expo/live-activity.ios.tsx`.
- **Watch for:** keep both compact sides narrow. Show the value people wait for, and not your name.

## live-activity

**Plain name:** a live card on the Lock Screen for one thing that is happening now.

- **What it is:** a card that updates in place, such as a delivery, a workout or a match.
- **On iOS:** Live Activity. **On Android:** Live Update, a promoted ongoing notification, from Android 16. It uses a
  standard notification style, such as the progress style, and no custom layout.
- **Use it when** it has a clear start and end, the person started it, and they would look at it several times. On iOS it
  should last no more than eight hours.
- **Not when** it is an advert, a chat message, a tip, a parcel that comes in three days, or anything private. The
  Lock Screen is public.
- **Visible alternative:** a status screen in the app with the same facts. People can turn activities off.
- **Timing:** three states: started, moving, done. Change icon, words and colour together at the end. End it as soon
  as the thing ends. On iOS it can stay up to four hours after that. Apple suggests 15 to 30 minutes for most.
- **Reduced motion:** the system handles it. Do not add your own loops.
- **Screen reader:** one sentence with the status and the time left.
- **Website or Expo Go:** neither. In Expo: `expo-widgets`, a development build, iPhone only. For Android write native code. Until
  then, or in Expo Go, offer the status screen in the app and a normal notification for each real step: "Packed", "Outside". Say
  that this is not a live card.
- **Watch for:** old news. Give each update a time after which it is marked as out of date, and say so in the card. For
  updates while the app is closed your server must send them through Apple's push service, which `expo-widgets` calls
  `enablePushNotifications`. Show the time of arrival and not the minutes left, because minutes stand still between updates. A sound or a lit screen is only for news that needs people.

## hud

**Plain name:** a short, silent note that a setting changed, such as "Silent on". The letters mean heads up display.

- **What it is:** a small pill or panel with an icon and a word or two. Nothing to press.
- **On iOS:** no ready part for apps. The system has its own for volume and silent mode. **On Android:** the nearest is a toast.
- **Use it when** the person changed something whose result is not in view, such as a mode set from a menu.
- **Not when** the control already shows the change, when there is anything to press, or for errors.
- **Visible alternative:** the state stays visible in its own place, such as the switch or a small icon.
- **Timing:** in within 0.2 s, stays about 1.8 s, out a little faster. A second one replaces the first.
- **Reduced motion:** a short fade, no slide.
- **Screen reader:** the switch says its own state. Announce the HUD only when the change came from somewhere else, or
  people hear it twice.
- **Website or Expo Go:** both, as your own part inside the app, below the camera cutout.
- **Watch for:** it must never block touches under it.

## action-sheet

**Plain name:** the choices that slide up after you press something that needs a decision.

- **What it is:** a short title, a few choices, the destructive one in red, and Cancel apart.
- **On iOS:** action sheet. SwiftUI calls it a confirmation dialog. **On Android:** no part with that name. Use a modal
  bottom sheet or a menu.
- **Use it when** a press can go more than one way: "Delete note" or "Save as draft".
- **Not when** there is only one way on and it can be undone, when people opened a menu themselves, or for more choices
  than fit without scrolling.
- **Visible alternative:** it opens from a visible button. Cancel is a button and not only a press outside.
- **Timing:** up in about 0.3 s, down a little faster.
- **Reduced motion:** fade in place.
- **Screen reader:** focus goes to the title, stays inside, and returns to the button that opened it.
- **Website or Expo Go:** Expo Go yes. A website can only imitate it, with a real `dialog`.
- **Watch for:** labels name the result, so never "Yes" and "OK". Three choices plus Cancel is a good limit. On iOS the
  destructive one goes first.

## swipe-actions

**Plain name:** drag a row sideways to find Delete, Archive or Done behind it.

- **What it is:** one to three buttons behind the end of a row, and perhaps one at the start.
- **On iOS:** swipe actions. **On Android:** swipe to dismiss, where the row leaves and Undo appears.
- **Use it when** people go through many rows and do the same one or two things.
- **Not when** the row sits in something that already moves sideways, or the action exists nowhere else.
- **Visible alternative:** required. A "more" button in the row, or the same actions in the detail screen.
- **Timing:** once the direction is clear, the row follows the finger exactly. On release, speed counts as well as distance. The rest
  takes about 0.25 s. A deleted row closes, so people see where it went.
- **Reduced motion:** the row still follows the finger, because that is the person's own movement. The rest is instant.
- **Screen reader:** hide the buttons behind the row and offer the same as custom actions of the row, or keep the "more"
  button in reach.
- **Website or Expo Go:** both. On the web set `touch-action: pan-y`, so scrolling still works.
- **Watch for:** Undo after deleting. Never start at the very edge of the screen, which belongs to Back. In right to
  left languages the side changes.

## haptic-feedback

**Plain name:** the small tap you feel in the phone.

- **What it is:** three families. Outcome: success, warning, refused. Impact: something landed or snapped. Selection: a
  value ticks past.
- **On iOS:** haptics. **On Android:** haptic feedback constants, such as confirm and reject.
- **Use it when** a payment went through, a dragged thing snapped into place, or an action was refused.
- **Not when** it is a normal tap, scrolling or moving between screens. Standard switches, sliders and pickers on iOS
  already play their own, so a second one feels broken.
- **Visible alternative:** required. The same news on the screen.
- **Timing:** in the same moment as the visible change, once.
- **Reduced motion:** a separate thing, and it may stay. Give vibration its own switch in the settings.
- **Screen reader:** the words are announced as well.
- **Website or Expo Go:** Expo Go yes. On the web only Chrome on Android. Safari on iPhone has no vibration for websites and
  Firefox has it switched off. Recipe for Expo: `examples/expo/haptic-feedback.ts`.
- **Watch for:** on an iPhone nothing is felt in low power mode, when it is turned off, or while the camera or dictation
  is in use.

## jiggle-mode

**Plain name:** hold an icon, everything wobbles, and you can move or remove things.

- **What it is:** an edit mode for a grid that people arrange themselves.
- **On iOS:** the Home Screen's edit mode. Apple gives apps no ready part. **On Android:** a selection or edit mode, mostly
  without the wobble.
- **Use it when** a grid is really personal and changes now and then: a dashboard of tiles, a set of shortcuts.
- **Not when** it is a list, which has an edit mode of its own, or when the order does not matter.
- **Visible alternative:** required. An Edit button to enter, Done to leave, and "Move earlier" and "Move later" for people
  who cannot drag.
- **Timing:** hold for about half a second. Tilt about one degree each way, neighbours out of step. The badges pop in within
  0.2 s.
- **Reduced motion:** no wobble. Show the mode with a border and the badges.
- **Screen reader:** "Remove Seeds" as a name, not "minus". Announce the new place: "place 2 of 6".
- **Website or Expo Go:** both, built by hand.
- **Watch for:** Undo after removing. Back or Escape leaves the mode first and the screen second.

## symbol-effect

**Plain name:** the icon itself reacts: it bounces, fills or changes into another one.

- **What it is:** a movement of the icon in the same place, such as a heart that fills.
- **On iOS:** symbol effects: bounce, scale, pulse, variable colour, replace. **On Android:** none ready for every icon.
  An animated vector drawable, or a small scale.
- **Use it when** a state changes in the icon that was pressed, or an icon can show ongoing work.
- **Not when** it is there to be noticed without a reason, or repeats in a list.
- **Visible alternative:** the state shows without the movement: filled or outlined, and a word where there is room.
- **Timing:** once, under 0.4 s. A loop only while work is really going on.
- **Reduced motion:** the icon swaps with no movement.
- **Screen reader:** a button with a name and a selected state. "Like the photo, selected".
- **Website or Expo Go:** in Expo Go the system effect runs on iPhone through `expo-symbols`. On Android and the web it is made
  by hand.
- **Watch for:** fill for a state that stays, move for a moment that passes. Hearts are red.

## shake-to-undo

**Plain name:** shake the phone to take back the last thing.

- **What it is:** an old iPhone gesture, mostly for typing. It asks before it undoes.
- **On iOS:** shake to undo. Text fields have it already. **On Android:** none.
- **Use it when** an app has its own drawing or editing and you want the known gesture as an extra.
- **Not when** people type on that screen, walk, run or drive with the app, or when it would be the only undo.
- **Visible alternative:** required, and it matters most here. An Undo button. WCAG also asks for a way to turn the motion
  off (2.5.4).
- **Timing:** several strong swings within a second, so that one bump does nothing.
- **Reduced motion:** the phone moves, not the screen. The question appears with a fade.
- **Screen reader:** the alert names what comes back: "Undo Clear Beds". Many people cannot shake a phone, so the button must be
  easy to find.
- **Website or Expo Go:** Expo Go yes, with the motion sensor. A website on an iPhone must first ask for motion access, which
  costs more than a visible Undo button, so there is no web recipe.
- **Watch for:** listen only while there is something to undo, and respect the setting.

## tab-bar

**Plain name:** the row of places at the bottom.

- **What it is:** three to five places of equal weight, always in reach.
- **On iOS:** tab bar, which floats in the current look. **On Android:** navigation bar, 64 dp high in the current look, with a pill behind
  the active icon.
- **Use it when** people go back and forth between a few places.
- **Not when** there are two places or one task. The tabs are places and never actions, so a "plus" does not belong among them.
  The one honest exception is `center-action` under [looks](#tab-bar-looks).
- **Visible alternative:** it is the visible way. Do not hide it on scroll while a screen reader is on.
- **Timing:** changing place is instant, or a short fade. Do not slide sideways, and do not swipe between main tabs on Android.
- **Reduced motion:** nothing to change.
- **Screen reader:** each tab says its name, that it is selected, and its badge in words: "Today, 2 jobs due".
- **Website or Expo Go:** Expo has the real one in `expo-router/native-tabs`. On the web, links in a `nav`, plus the bottom inset.
- **Watch for:** labels stay on, one word if possible. Each place remembers where it was. Pressing the active one goes to the
  top. An empty place stays open and explains itself.

### Tab bar looks

**The system bar is the first choice.** It brings large text, insets, screen reader support and the current look for free. A
drawn look is for an app with a strong brand of its own, or for a web app, which has to draw its bar anyway. **One look per app.**
Offer two or three that suit the subject and let the user choose. All ten can be tried in `demo/index.html`, under Tab bar looks.

Recipes: `examples/web/tab-bar-looks.html` with `data-look`, and `examples/expo/tab-bar-looks.tsx` with a `look` prop. Both use the
same names.

| Look | What it does | Fits | Costs, and what to watch for |
|---|---|---|---|
| `floating-pill` | A capsule above the edge. A pill slides behind the active place | A strong colour, long pages | It covers content, so the last row must scroll clear of it |
| `sliding-dot` | The active place rises. A dot slides below and stretches on the way | Nearly every app. The quiet one | The dot is small. The filled icon carries the state too |
| `glass` | A see-through capsule with a bright rim and a lighter pill | Photos and maps that run behind the bar | Words must stay readable over the lightest and the darkest picture. It blurs all the time, which costs power on weak phones |
| `center-action` | A raised plus turns into a cross and opens three actions | Making something is the main thing people come for | See the rule below |
| `label-reveal` | The active icon opens into a pill with its word. The others move aside | A few icons everybody knows, in an app used every day | It hides the other words, so new people have to guess, and the targets move. Visible labels are the default |
| `curved-notch` | A raised circle sits in a dip. Both travel together | A playful brand, three or four places | The most work. The end places need room for the dip |
| `glow` | A dark bar with a line of light and a beam, one colour per place | Music, games, night use | Foreign in a light app. Each colour has to mean the same on its pages |
| `bounce` | The icon gains colour, jumps over the edge and lands larger | Children, hobbies, habits | Fun at first, tiring all day. It needs your own small pictures, not emoji |
| `badge` | Nothing moves but the news. A count pops, a dot pulses three times | Messages, orders, jobs | Count only what people can act on. Opening the place clears it |
| `morph` | A blob goes flat on the way and round again at the next icon | A soft, friendly brand | Only when it is quick. Slower, it gets in the way |

**What every look keeps**

- Labels on, except in `label-reveal`, where every icon still has its full name for a screen reader.
- The active place has a filled icon and a marker, never colour alone, and `aria-current="page"` on the web.
- 200 to 300 ms, and the page changes at once without waiting for the marker. A second press carries on from where the marker is.
- An icon always has the colour that fits what is behind it, also half way. The marker never leaves the bar at the first or the
  last place, and it follows the real position of the button, so right to left works.
- Reduced motion: the marker is simply in the new place.

**`center-action` breaks a rule, so it has conditions.** Use it only when making something is the main thing people do in this app.
A camera or a diary, not a shop or a bank. It is then a real button outside the list of places. It has a name, says whether it is
open, takes the focus to the first action and gives it back, and closes with Escape, Back and a press outside. No glow, and no
second plus on the pages. In all other apps the action goes in the toolbar or a floating button.

## bottom-sheet

**Plain name:** a panel that slides up over the screen for a short side task.

- **What it is:** real content in a panel with one or two heights, a grabber and a way to close it.
- **On iOS:** sheet, with medium and large heights. **On Android:** bottom sheet, which opens at half the screen or less.
- **Use it when** the task is short and belongs to what is behind: filters, details, choosing a place.
- **Not when** the task has several steps or much typing, which want a full screen, and never on top of another sheet.
- **Visible alternative:** required. A Close or Cancel button. A press on the grabber changes the height, so dragging is never
  the only way.
- **Timing:** about 0.3 s in, a little faster out. It follows the finger, and a quick flick closes it.
- **Reduced motion:** a fade.
- **Screen reader:** focus goes in, what is behind cannot be reached, and focus returns to the button on close.
- **Website or Expo Go:** both. On the web use a real `dialog`.
- **Watch for:** when something was typed, keep it or ask before a swipe throws it away. Give it a width limit on tablets. Android
  uses 640 dp.

## pull-to-refresh

**Plain name:** pull the list down to look for something newer.

- **What it is:** a shortcut for a refresh that also happens by itself.
- **On iOS:** refresh control. **On Android:** pull to refresh. The names are the same in practice.
- **Use it when** a list changes often and the newest is on top.
- **Not when** the content never changes, the newest is at the bottom, or the screen is a form or a map.
- **Visible alternative:** automatic refresh when the app comes back, and a Refresh button where freshness matters.
- **Timing:** the pull resists. Past the point the spinner stays until the work is done, never for a fixed time.
- **Reduced motion:** a pulse in place of the turning spinner on the web. The system parts handle it.
- **Screen reader:** announce the end: "Readings updated". Offer the button, because pulling is hard with a screen reader.
- **Website or Expo Go:** both. A page in a browser tab already has the browser's own, so build it only for the installed app.
- **Watch for:** keep the old rows on the screen, also when it fails, and show their age: "Updated 09:40".

## undo-snackbar

**Plain name:** the small bar that says "Deleted" and offers Undo.

- **What it is:** one line, one action, for something that was just done.
- **On iOS:** no system part. A small banner of your own near the bottom. **On Android:** snackbar.
- **Use it when** something was removed, archived or moved and can still come back.
- **Not when** it is an error, a question, or news that people must read. Do not use it for actions that nobody would undo.
- **Visible alternative:** where time runs out, the thing can still be found somewhere: a bin, an archive, a history.
- **Timing:** about 6 s. It pauses, or waits to be closed, while a screen reader or the keyboard is on it. One at a time.
- **Reduced motion:** a fade.
- **Screen reader:** announce "Beans deleted. Undo is available" without moving focus.
- **Website or Expo Go:** both.
- **Watch for:** the real deletion runs when the bar closes, when another one opens, and when the app goes to the background. If the
  deletion then fails, the item comes back with a reason. Place the bar above the tab bar and above a floating button.

## one-time-code

**Plain name:** type the code we sent you.

- **What it is:** one short number field that the phone can fill in from the message.
- **On iOS:** one time code autofill, offered above the keyboard. **On Android:** SMS code autofill.
- **Use it when** a phone number or a sign in must be confirmed.
- **Not when** a passkey or the phone's own unlock can do it with less work.
- **Visible alternative:** paste works, typing works, and there is a way out: a new code, another number, a call or an email.
- **Timing:** check once when the last digit is in. Allow a new code after about 30 s, and show the seconds.
- **Reduced motion:** no shaking on a wrong code. The words are enough.
- **Screen reader:** one field named "Code, 6 digits". Six boxes are six fields to get lost in. The error is announced.
- **Website or Expo Go:** both.
- **Watch for:** one real field, also if the look has six boxes. Digits run left to right in every language. Keep the code after a
  mistake. The server checks it and limits the tries.

## keyboard-form

**Plain name:** a form that still works when half the screen is keyboard.

- **What it is:** the focused field and the main button stay in view, and the return key goes on.
- **On iOS:** keyboard avoidance. **On Android:** window insets for the keyboard, called IME.
- **Use it when** there is any field at all.
- **Not when** a picker, a scan or a good default can save the typing.
- **Visible alternative:** Next on the keyboard is a shortcut. Pressing the next field works too.
- **Timing:** the button moves together with the keyboard, not after it.
- **Reduced motion:** the system decides how the keyboard moves. Follow it.
- **Screen reader:** labels above the fields and connected to them. On a mistake, focus goes to the first wrong field and its
  message is read.
- **Website or Expo Go:** both. The details differ, see `forms-and-keyboard.md`.
- **Watch for:** the number pad on an iPhone has no return key, so a button must stay in view.

## permission-ask

**Plain name:** the moment the app asks for your camera, place or notifications.

- **What it is:** the system question, asked from the control that needs it, and a plan for "no".
- **On iOS:** a system alert, asked once. **On Android:** a system dialog. After two refusals it never appears again.
- **Use it when** the person pressed something that cannot work without it.
- **Not when** the app has just opened, or when "we may need it later".
- **Visible alternative:** the way without it: type the address, choose a photo, look in the list.
- **Timing:** right after the press. A wasted question is hard to get back.
- **Reduced motion:** nothing to change.
- **Screen reader:** the switch returns to off when the answer is no, and the reason is announced.
- **Website or Expo Go:** Expo Go with limits, see its recipe. A website can ask for camera, place and notifications, but on an iPhone
  notifications only work after the app was added to the Home Screen. A website cannot open the settings.
- **Watch for:** after "no", explain in place and link to Settings. Look again when the app returns. Never draw a copy of the
  system question. On Android a notification channel must exist before the question can appear.

## loading-empty-error-offline

**Plain name:** what the screen shows when there is nothing perfect to show.

- **What it is:** four states of every screen with data. On a phone, offline is normal.
- **On iOS:** ready parts for progress and for an empty screen. **On Android:** ready parts for progress. The empty screen is yours.
- **Use it when** a screen shows data from anywhere.
- **Not when:** never leave it out. A calculator needs none.
- **Visible alternative:** Try again is a button. It also tries by itself when the connection returns.
- **Timing:** saved content at once. A skeleton only after about 0.3 s, so that quick loads do not flicker.
- **Reduced motion:** a still skeleton, no shimmer.
- **Screen reader:** the skeleton is one stop: "Loading beds". Errors and the offline line are announced politely.
- **Website or Expo Go:** both. A web app also needs a service worker to open without a connection. The recipe does not include one.
- **Watch for:** see the four below.

| State | Say | Never |
|---|---|---|
| Loading | The shape of what is coming, or the saved version of it | A spinner on a blank screen each time |
| Empty | What will be here, and the one action that starts it. No results: repeat the search and offer a way out | "No data" |
| Error | What happened, whether their work is safe, Try again | "Something went wrong", or losing what was typed |
| Offline | "Offline. Saved at 09:40", as a quiet line above the saved content. Changes made now are marked as waiting | An alert, or pretending that a payment or booking went through |

## week-strip

**Plain name:** seven days in a row above a list, with the whole month behind a button.

- **What it is:** a week of day buttons. Pressing one shows the list of that day below. It opens into the month and closes back to
  the week of the chosen day.
- **On iOS:** no ready part with a week. The nearest is the graphical date picker, or a calendar view with marks, and both show a
  month. **On Android:** none. The nearest is the date picker.
- **Use it when** a list belongs to days, and most visits are about this week: work days, classes, bookings, a diary.
- **Not when** people pick one date in a form or a date far away, which is the system's date picker, when they compare whole days
  hour by hour, or when nearly every day is empty. Then show a list of what comes next.
- **Visible alternative:** required. Previous and next as buttons, for the swipe. A button with a word for month and week, also if the
  strip can be pulled open. A Today button as soon as today is out of view.
- **Timing:** about 300 ms to open and close, 240 ms to the next week. The other weeks are cut off by a mask and the chosen week glides
  without a jump. A second press turns it round from where it is. The list changes at once.
- **Reduced motion:** no slide and no fold. The new week or month is simply there, with a short fade.
- **Screen reader:** each day is a button with its full date, "today" if it is, and the number: "Tuesday 5 January 2027, today, 2 jobs".
  It says whether it is chosen. After previous or next, the new day is announced. With a keyboard the days are one stop: arrows for days
  and weeks, Home and End for the ends of the week, Page Up and Page Down for months.
- **Website or Expo Go:** both, built by hand. Recipes: `examples/web/week-strip.html` and `examples/expo/week-strip.tsx`.
- **Watch for:** see the lists below.

| Mark | Means | Drawn as |
|---|---|---|
| Chosen day | The list below belongs to it | A filled shape |
| Today | Where we are now, chosen or not | A ring. Both together are a filled shape with a ring |
| Something is on | At least one thing on that day | One dot. No dot on an empty day |

- **Room:** seven targets of 44 need 308 px, so on a phone of 320 px the strip runs nearly from edge to edge, with no card and
  margins round it. From about 340 px on there is room for 48. The day numbers stop growing somewhere between one and a half and two
  times, because two digits have to fit a seventh of the width. Everything else on the screen keeps growing.
- **Previous and next move the chosen day too**, by a week or a month, so the list always belongs to a day in view. 31 January goes to
  28 February and then to 31 March.
- **The language decides** on which day the week starts, the names and the direction. In Hebrew it starts on Sunday, at the right, and
  the arrows and the swipe turn round. Let people change the first day if your users live in several countries.
- **Dates are year, month and day**, not a moment in time. Adding 24 hours goes wrong in the night when the clock changes. Read today
  from the phone's own calendar, and read it again at midnight and when the app comes back.
- **An empty day says so** and shows the way to the next day with something on it.
- A plain surface is enough. No gradient, and no colour per day.
