# Expo recipes

One file for each pattern, in TypeScript. Copy the ones you need, with `shared.tsx`, and replace its colours
with the project's own. `../../references/patterns.md` says when to use each one.

| File | Needs also | Runs in Expo Go |
|---|---|---|
| `action-sheet.tsx` | | Yes |
| `bottom-sheet.tsx` | | Yes |
| `haptic-feedback.ts` | | Yes |
| `hud.tsx` | | Yes |
| `jiggle-mode.tsx` | `undo-snackbar.tsx` | Yes |
| `keyboard-form.tsx` | | Yes |
| `live-activity.ios.tsx`, for `live-activity` and `dynamic-island` | `live-activity.ts` | **No.** A development build on an iPhone |
| `loading-empty-error-offline.tsx` | | Yes |
| `one-time-code.tsx` | | Yes |
| `permission-ask.tsx` | | Yes, for local reminders. Push on Android needs a development build |
| `pull-to-refresh.tsx` | | Yes |
| `shake-to-undo.tsx` | | Yes |
| `swipe-actions.tsx` | `action-sheet.tsx`, `undo-snackbar.tsx` | Yes |
| `symbol-effect.tsx` | | Yes. The system effect is iPhone only |
| `tab-bar.tsx` | A route file for each tab | The docs do not say. Test it, or use a development build |
| `tab-bar-looks.tsx`, ten drawn bars for a brand that needs its own | A route file for each tab, `react-native-svg`, `expo-glass-effect` | Yes. Real glass needs iOS 26 or later |
| `undo-snackbar.tsx` | | Yes |
| `week-strip.tsx`, with `FaceRow` and `ReminderBell` | `expo-localization` | Yes |

The last column comes from the Expo docs and the packages each file uses. It was not tried on a phone.

## Set up

```bash
npx expo install expo-router expo-haptics expo-symbols expo-font expo-sensors expo-notifications expo-network expo-linking @expo/ui react-native-gesture-handler react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens
```

Take only the packages that your files import. For the Live Activity add `expo-widgets`. For the drawn tab bars add:

```bash
npx expo install react-native-svg expo-glass-effect
```

`react-native-svg` draws `curved-notch` and `glow`. `expo-glass-effect` is only for `glass`. Leave out the import and the
section if you take another look.

For `week-strip.tsx` add:

```bash
npx expo install expo-localization
```

It tells the language and the first day of the week set on the phone.

- **Dark mode:** set `"userInterfaceStyle": "automatic"` in `app.json`. The template says `light`.
- **Top inset:** the lists and forms fill the space they get. Put them under a header, or add
  `useSafeAreaInsets().top` yourself. The bottom inset is handled where something sits there.
- **Message above a bar:** if you draw your own tab bar, pass its height to `UndoSnackbar` as `above`.
- **Live Activity:** add the `expo-widgets` plugin to `app.json`, then make a development build. The name in
  `createLiveActivity` must stay the same between versions.
- **Permission:** `permission-ask.tsx` cancels every planned notification of the app when it is turned off. Keep
  the ids of your own reminders if there is more than one kind.
- **Languages:** move the words into the project's translation files. Plurals and right to left need it.

## The drawn tab bars

`tab-bar.tsx`, the system bar, is the default. `tab-bar-looks.tsx` is for the case where the bar itself must carry the
brand. Pass one name to `look`:

| `look` | What moves |
|---|---|
| `floating-pill` | A pill slides behind the active tab of a solid capsule |
| `sliding-dot` | The active icon rises, and a dot slides under it, stretched into a dash on the way |
| `glass` | A lighter pill slides in a translucent capsule. Solid on Android, on the web, before iOS 26 and with Reduce Transparency |
| `center-action` | A plus turns into a cross and up to three actions fan out |
| `label-reveal` | The active icon opens into a pill with its label. The only one that hides labels |
| `curved-notch` | A raised circle and the dip under it travel together |
| `glow` | A line of light and a beam on a dark bar, one colour for each tab |
| `bounce` | The active icon gains colour, tilts, jumps and settles larger |
| `badge` | A count pops when it changes, a status dot pulses three times and rests |
| `morph` | A blob stretches flat and is round again on arrival |

- **It uses the JavaScript tabs:** `Tabs` from `expo-router/js-tabs`, not `NativeTabs`. The layout file is in the comment
  at the top of the recipe. Titles, icons, `tabBarBadge` and `href: null` come from the usual screen options.
- **Page under the bar:** `floating-pill`, `glass`, `curved-notch` and `morph` lie over the page. Pad each list with
  `useBottomTabBarHeight()`.
- **Badge:** the bar does not own the numbers. Clear them in your data when `onSeen` is called.
- **Center action:** both platforms advise against an action in the bar. Offer the same actions on a screen too.
- **Large text:** labels stop growing at one and a half times, as there is no more room. On iOS holding a tab shows
  it large.
- **Words to translate:** "tab, 1 of 4" for VoiceOver, "2 new" (`sayCount`), and "Add" (`actionsLabel`).
- **On the web** the tabs are buttons and not links, so they cannot be opened in a new browser tab.

## The week strip

`WeekStrip` shows one week. The Month button or a drag down opens the month, and it folds back to the week of the chosen day.

- **Place:** edge to edge, outside any `ScrollView`. Each day is a seventh of the width, which is 45 on a phone 320 wide
  and 48 from 336 on. Padding around it makes the days smaller. The list of the day goes inside it as `children`.
- **Days are text**, such as `'2027-03-04'`. Make today with `dayOf(new Date())` and not with `toISOString()`, which gives
  the day in London.
- **Dots:** `marks` holds the number of things on each day. A day without a number gets no dot, and shows `empty` when chosen.
- **Language:** pass `locale` when the app has its own language setting. Names, direction and the first weekday follow it.
  Without it the language and the first weekday set on the phone count. `firstDay` wins over both.
- **Words to translate:** `words` for the strip, `say` for `FaceRow`, `label` and `say` for `ReminderBell`.
- **Short screens:** when the month does not fit, its weeks scroll. The drag is off then and the button folds.
- **Large text:** the day numbers stop at twice their size, as there is no more room. The full date below keeps growing.
- **Faces:** show only people who agreed to be shown.
- **Bell:** it only draws the switch. Ask for permission as in `permission-ask.tsx`, and change `on` when that worked.

## Tested with

Expo SDK 58, December 2026. Strict TypeScript found no errors, `expo export` bundled the files for iOS, Android
and web, and `expo-doctor` passed. The main actions were tried in the web build in Chromium. **Nothing here was
run on an iPhone, an Android phone or a simulator**, so try gestures, haptics, the keyboard, VoiceOver and
TalkBack on real devices.

`tab-bar-looks.tsx` was looked at in the web build in all ten looks: still, in the middle of a slide, dark, Hebrew
right to left, and at 320 wide with labels one and a half times as large. Fast taps, a stopped `tabPress`, a long press,
48 high targets, reduced motion, and opening and closing the fan by press, outside press and Escape were tried there too.
Still to try on phones: the real glass and Reduce Transparency, right to left as a phone does it, the system's text size,
hiding with the Android keyboard, Android Back, the VoiceOver escape gesture, and how smooth it is.

`week-strip.tsx` was tried in the web build: opening and folding by button and by drag, turning around halfway, the kept
week measured during the fold, paging, Today with its focus, a chosen day changed from outside, reduced motion, tab order,
and the month scrolled by touch on a short screen. It was looked at as a week, halfway, as a month, dark, in Hebrew and
Arabic right to left, at 320 wide and with text twice as large. The date part was tested alone in three time zones, over
clock changes, the turn of the year, leap days and months of four and six rows. Still to try on phones: the drag and how
smooth the fold is, VoiceOver and TalkBack, right to left as a phone does it, month and day names as Hermes gives them,
the system's text size, and the day changing at midnight.

| Package | Version |
|---|---|
| expo | 58.1.5 |
| react-native, react | 0.88.2, 19.3.0 |
| typescript | 6.0.3 |
| expo-router | 58.1.2 |
| @expo/ui | 58.2.1 |
| expo-widgets | 58.0.35 |
| expo-haptics | 58.0.8 |
| expo-symbols | 58.0.5 |
| expo-sensors | 58.0.5 |
| expo-notifications | 58.1.12 |
| expo-network | 58.0.6 |
| expo-linking | 58.0.18 |
| react-native-gesture-handler | 3.3.0 |
| react-native-reanimated, react-native-worklets | 4.7.1, 0.13.3 |
| react-native-safe-area-context | 5.11.1 |
| react-native-screens | 4.31.0 |
| react-native-svg | 15.16.0 |
| expo-glass-effect | 58.0.6 |
| expo-localization | 58.0.5 |

On an older SDK check three things first. `expo-router/native-tabs` was `expo-router/unstable-native-tabs` from
SDK 54 to 57, `bottom-sheet.tsx` uses the shared `BottomSheet` of `@expo/ui`, and `TextInputInstance` is a type of
the newer React Native types.
