# Layout and navigation

Read this for a new app or a new screen. Contents: [Places](#choose-the-places) · [Back](#back) ·
[One screen](#one-screen) · [Reach](#reach) · [Safe areas](#safe-areas) · [Rows](#lists-and-rows) · [List and detail](#list-and-detail-screens) ·
[Sheets, alerts, full screens](#sheet-alert-or-full-screen) · [Wide and folding](#landscape-tablets-and-folding-phones)

## Choose the places

Write the places as a list before drawing anything. A place is somewhere people go back to. An action is not a place.
An app that is mostly about making things may add one button beside the places, see `center-action` in `patterns.md`.

| Pattern | Fits | Does not fit |
|---|---|---|
| Tab bar | Three to five places of equal weight, visited often | Actions, two places, one task |
| Stack | Going deeper: list, item, detail | Side steps that end with Done or Cancel |
| Sheet or full screen on top | One task, then back | Browsing |
| Tabs or segments in a page | Views of the same content | Main places |
| Rail or sidebar | Wide windows | Narrow phones |
| Menu | Rare places, account, settings | Hiding the main places of a small app |
| One screen, no bar | A tool that does one thing | A bar with one or two tabs to look like an app |

- Settings and account rarely earn a tab. Put them behind an icon in the first place.
- The title of a screen is the place, not the app's name. Keep it short, under about 15 characters on iOS.
- After a restart, people return to where they were.

The bar itself is described under `tab-bar` in `patterns.md`. A bar with a style of its own is under "Tab bar looks" there, with ten to
choose from. Take the system bar unless the brand or a web app calls for a drawn one.

## Back

- Every deeper screen has a visible back button on iOS and in web apps, and the edge swipe works on iOS.
- Android has a system gesture from both sides, with a preview of where it leads. Custom handling must use the current
  back API, or it stops working in apps that target Android 16.
- Back closes the top thing first: keyboard, menu, sheet, edit mode, then the screen.
- Coming back keeps the scroll position, the filter and the chosen tab.
- After something was finally sent there is no way back into the form. End on the result. Before that, Back between the steps
  keeps what was typed, so people can correct a number they mistyped.

## One screen

- One reason for the screen, and one prominent button. The others are quieter in style, not smaller.
- The first screen opens on content or on the first real task. A returning person sees what changed.
- Margins of 16 and spacing in steps of 4 and 8 are a safe start for both platforms. The margin is a judgement.
- **Closer means together.** Leave 4 between lines of one item, 8 between items of one group and 24 between groups. When all gaps are
  the same, nobody sees the groups.
- **Larger things have larger corners:** about 28 for a sheet or a calendar, 20 for a card, 14 for a small button. A corner inside
  another is smaller by the gap between them.
- Content decides the density. If only three things fit on a phone, check the padding first.
- Pictures and colour may fill the width. Reading text may not touch the edges.

## Reach

The middle and the bottom are the easiest to reach, so the main action, search and tabs go low. Rare and risky things go
high. People hold phones in many ways and change hands, so do not draw exact thumb maps, and do not put the main action in a
corner that suits only the right hand. A button across the width works for both.

## Safe areas

**Backgrounds go to the edge, content does not.** Pictures, colour and scrolling lists run under the system bars. Text and
buttons stay inside the insets.

- **Read all four sides.** In landscape the camera cutout moves to a side.
- **Never write 44, 34 or 24 for a bar.** Read the inset.
- **The last row** must scroll clear of the bar. Put the inset inside the scrolling content, not around the scroller.
- **Android is edge to edge** for apps that target Android 15, and from Android 16 there is no way out of it. Treat it as given.
- **Keep drag and tap targets out** of the system gesture areas at the sides and the bottom.
- **A bar above the keyboard** does not need the bottom inset, because the keyboard covers the home bar. Counting both leaves a gap.

| Stack | How |
|---|---|
| Expo, React Native | `react-native-safe-area-context`: `useSafeAreaInsets()`. System headers and tab bars handle their own |
| SwiftUI | Content respects it by default. Extend only backgrounds past it |
| Compose | `Scaffold` passes padding to its content. Use it, or `safeDrawing` insets |
| Flutter | `Scaffold` and `SafeArea` |
| Web app | `viewport-fit=cover` with `env(safe-area-inset-top)` and the other three. Use `dvh` for the shell. Chrome on Android also draws to the bottom edge, so this is not only for iPhones |

## Lists and rows

- A list suits things of the same kind. Cards suit different things, or strong pictures.
- A row: one picture or icon, a title, one supporting line, one thing at the end. Two controls at the end is usually one too many.
- The whole row is the target. A second button inside needs its own full target.
- On iOS a chevron says that it goes deeper. Android rows usually have none.
- Let titles wrap to two lines before you cut them. Cutting hides the part that differs.
- Sort by what people look for: next, newest, nearest. Say which one it is.

## List and detail screens

- **Say a thing once.** If a `week-strip` shows the date, the heading below says what the list is, such as "Jobs", and the rows leave
  the date out. The same goes for a name in the title and again in each row.
- **Put the action beside its subject.** A button that adds to the chosen day sits by the calendar, small and with a word: "Add job". It
  is still the one main action of the screen, so the floating button or the plus in the toolbar goes.
- **A mark must mean something.** A dot on every day or a colour stripe on every row says nothing. Give it a meaning people can check
  and a word or a key, or leave it out.
- **Faces show who is in it.** At most three, overlapped a little, each with a ring in the colour of the surface, then "+4". Initials when
  there is no picture. The row is one stop for a screen reader: "Coming: Noa, Tom, Dana and 4 more". Leave it out where people do
  not matter to the decision, never invent faces, and show who comes only to those who may know.
- **A bell or another switch in a bar** shows both states by shape: filled when on, crossed out when off. Its name stays the same,
  "Remind me an hour before", and the state is set in code, `aria-pressed` on the web and `accessibilityState` in React Native.
- **One set of outlined icons** with one line weight, and the filled version for the active place. Names stay under the tabs.

The demo has such a screen before and after, under "Clean up a screen" in `demo/index.html`.

## Sheet, alert or full screen

| Need | Use |
|---|---|
| A short task about this screen | `bottom-sheet` |
| Work beside live content, such as a map | A sheet that does not block what is behind |
| A choice after a press | `action-sheet` |
| Something serious that cannot be undone | An alert, with up to three buttons on iOS |
| Long or in several steps | A full screen with its own title and a way out |
| "Done, take it back?" | `undo-snackbar` |

Never two sheets at once. No alert when the app opens, and none for things that can be undone.

## Landscape, tablets and folding phones

- Decide by the width of the **window**, never by the name of the device or its orientation. Apps run in split screen too.
- Android steps: under 600 dp compact, 600 to 839 medium, 840 to 1199 expanded, 1200 to 1599 large, wider is extra large. A height
  under 480 dp is compact, which is nearly every phone in landscape. iOS has compact and regular size classes.
- Compact shows a list or a detail. Expanded shows both, with the same item chosen.
- The bar becomes a rail or a sidebar when it is wide. Text keeps a width limit, and so do sheets.
- A phone in landscape has little height. Make the bars shorter instead of adding a second pane.
- Do not lock the orientation without a real need. Large Android screens ignore the lock for apps that target Android 16.
- On a folding phone keep important things off the fold, and change little when it opens. The same features stay in every position.
