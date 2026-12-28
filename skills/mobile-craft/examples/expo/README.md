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
| `undo-snackbar.tsx` | | Yes |

The last column comes from the Expo docs and the packages each file uses. It was not tried on a phone.

## Set up

```bash
npx expo install expo-router expo-haptics expo-symbols expo-font expo-sensors expo-notifications expo-network expo-linking @expo/ui react-native-gesture-handler react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens
```

Take only the packages that your files import. For the Live Activity add `expo-widgets`.

- **Dark mode:** set `"userInterfaceStyle": "automatic"` in `app.json`. The template says `light`.
- **Top inset:** the lists and forms fill the space they get. Put them under a header, or add
  `useSafeAreaInsets().top` yourself. The bottom inset is handled where something sits there.
- **Message above a bar:** if you draw your own tab bar, pass its height to `UndoSnackbar` as `above`.
- **Live Activity:** add the `expo-widgets` plugin to `app.json`, then make a development build. The name in
  `createLiveActivity` must stay the same between versions.
- **Permission:** `permission-ask.tsx` cancels every planned notification of the app when it is turned off. Keep
  the ids of your own reminders if there is more than one kind.
- **Languages:** move the words into the project's translation files. Plurals and right to left need it.

## Tested with

Expo SDK 58, December 2026. Strict TypeScript found no errors, `expo export` bundled the files for iOS, Android
and web, and `expo-doctor` passed. The main actions were tried in the web build in Chromium. **Nothing here was
run on an iPhone, an Android phone or a simulator**, so try gestures, haptics, the keyboard, VoiceOver and
TalkBack on real devices.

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

On an older SDK check three things first. `expo-router/native-tabs` was `expo-router/unstable-native-tabs` from
SDK 54 to 57, `bottom-sheet.tsx` uses the shared `BottomSheet` of `@expo/ui`, and `TextInputInstance` is a type of
the newer React Native types.
