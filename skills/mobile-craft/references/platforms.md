# iOS, Android and the parts to use

Read this for a native app, or for one app on both platforms. Contents: [What differs](#what-differs) · [iOS now](#ios-now) ·
[Android now](#android-now) · [Component names](#component-names) · [One codebase](#one-codebase-two-platforms) · [Stores](#store-rules-that-change-the-design)

## What differs

| | iOS | Android |
|---|---|---|
| Back | A button at the top leading side, and a swipe from the edge | A system gesture from either side, with a preview, and an arrow in the top bar |
| Main action | In the toolbar, trailing and tinted, or a wide button | A floating button at the bottom end, or a wide button |
| Main places | Tab bar that floats | Navigation bar, full width, 64 dp, with a pill on the active icon |
| Large title | Shrinks on scroll | A taller top bar that collapses |
| Pressed | Dims, or the glass reacts | A ripple |
| Choices after a press | Action sheet | Bottom sheet or menu |
| Short message | None from the system. In place, or your own banner | Snackbar |
| More for a row | Swipe actions, and holding opens a menu | A three dot button, and holding selects |
| Deeper row | A chevron at the end | Usually nothing |
| Icons | SF Symbols, for Apple platforms only | Material Symbols |
| Share icon | A square with an arrow up | Three joined dots |
| Running now | Live Activity, Dynamic Island | Live Update, with a status bar chip |
| Reading text | 17 pt | 16 sp |
| Cancel and Done | Cancel at the start, Done at the end | Close at the start, Save at the end |

The pressed, row, share icon and last rows are common practice, not a figure from the guidelines.

## iOS now

The current look puts controls on a glass layer that floats over the content.

- Glass belongs to the control layer: tab bar, toolbar, sheet controls. Never to cards, lists or backgrounds.
- The standard parts get it for free. Remove your own bar backgrounds, or they fight with it.
- Tint one thing: the main action.
- Try it with reduced transparency and increased contrast.
- On the web and on Android do not imitate it with blur on every card. One solid bar is better.

## Android now

The current Material look is called Expressive.

- The navigation bar is 64 dp. The active item has a filled icon in a pill, the others are outlined.
- Movement uses springs. Position may pass the end slightly, colour and fade do not.
- Expressive does not mean loud everywhere. Spend shape and movement on one moment.
- The gesture bar stays transparent, and lists run under it.

## Component names

There is **no sample code** for these three here. The names were checked against the official docs in December 2026. Read the page
for the version you build with, and compile it. "By hand" means that no ready part exists.

| Slug | SwiftUI | Jetpack Compose, Material 3 | Flutter |
|---|---|---|---|
| `dynamic-island` | `DynamicIsland` in WidgetKit, inside an `ActivityConfiguration` | None | None. Native iOS code |
| `live-activity` | `Activity` in ActivityKit with `ActivityConfiguration` | A Live Update notification: `Notification.ProgressStyle`, with a request to be promoted | None. Native code on each side |
| `hud` | By hand, as an overlay | By hand, or a `Toast` | By hand, with an `Overlay` |
| `action-sheet` | `confirmationDialog` | `ModalBottomSheet` or `DropdownMenu` | `showCupertinoModalPopup` with `CupertinoActionSheet`, or `showModalBottomSheet` |
| `swipe-actions` | `swipeActions` on a row of a `List` | `SwipeToDismissBox` | `Dismissible` |
| `haptic-feedback` | `sensoryFeedback` | `LocalHapticFeedback` with `HapticFeedbackType` | `HapticFeedback` |
| `jiggle-mode` | By hand. For a list `EditButton` | By hand | By hand. For a list `ReorderableListView` |
| `symbol-effect` | `symbolEffect` | `AnimatedImageVector`, or an animated scale | `AnimatedIcon`, or `AnimatedSwitcher` |
| `shake-to-undo` | `undoManager` in the environment. Text fields have it | By hand, with the sensor | By hand. For text the state is in `UndoHistory` |
| `tab-bar` | `TabView` with `Tab` | `NavigationBar` with `NavigationBarItem` | `NavigationBar`, or `CupertinoTabBar` |
| `bottom-sheet` | `sheet` with `presentationDetents` and `presentationDragIndicator` | `ModalBottomSheet` | `showModalBottomSheet`, or `showCupertinoSheet` |
| `pull-to-refresh` | `refreshable` | `PullToRefreshBox` | `RefreshIndicator`, or `CupertinoSliverRefreshControl` |
| `undo-snackbar` | By hand | `SnackbarHost` with `showSnackbar` and an `actionLabel` | `SnackBar` with `SnackBarAction` |
| `one-time-code` | `textContentType(.oneTimeCode)` | `ContentType.SmsOtpCode` in `semantics` | `AutofillHints.oneTimeCode` |
| `keyboard-form` | `FocusState`, `submitLabel`, `scrollDismissesKeyboard` | `imePadding`, `KeyboardOptions` with an `imeAction` | `Scaffold`, with `resizeToAvoidBottomInset`, and `AutofillGroup` |
| `permission-ask` | The framework's own request, such as `requestAuthorization` for notifications. `openSettingsURLString` for "no" | `rememberLauncherForActivityResult` with `RequestPermission`, `shouldShowRequestPermissionRationale`, `ACTION_APPLICATION_DETAILS_SETTINGS` | None in the framework. A plugin |
| `week-strip` | By hand. The nearest is `DatePicker` with `datePickerStyle(.graphical)`, or `UICalendarView` from UIKit, which can mark days | By hand, with `HorizontalPager`. The nearest is `DatePicker` | By hand, with `PageView`. The nearest is `CalendarDatePicker` |
| `loading-empty-error-offline` | `ProgressView`, `redacted`, `ContentUnavailableView`, `NWPathMonitor` | `CircularProgressIndicator`, `ConnectivityManager` with a `NetworkCallback` | `CircularProgressIndicator`. The connection needs a plugin |

SwiftUI has ready row actions for screen readers in `accessibilityAction`, Compose in `customActions`, Flutter in `Semantics`. Use
`interactiveDismissDisabled` in SwiftUI when a sheet holds something unsaved.

## One codebase, two platforms

- **Let the parts differ and the content stay.** Tab bar, sheet, picker, alert and back come from the system on each side.
- In Expo use the native tab bar and sheet before a drawn one, and give separate files (`name.ios.tsx`, `name.android.tsx`) to a part that
  really differs.
- One icon set per platform, or one neutral set of your own for both. SF Symbols are for Apple platforms.
- Take 48 high targets and 16 for reading text as the shared floor, and let iOS use 17.
- Look at both platforms each time. A screen that was only seen on one has not been checked.

## Store rules that change the design

- A website in a wrapper can be refused by Apple. The app must do something that the website does not.
- An account made in the app can be deleted in the app. Google also asks for a web page for it.
- Screenshots show the app in use, with invented people and not real ones.
- The rules change. Read the current ones before a release.
