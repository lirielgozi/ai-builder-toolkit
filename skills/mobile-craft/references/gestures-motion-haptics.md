# Gestures, motion and haptics

Read this when something is dragged, swiped, held or shaken. The entries in `patterns.md` have the details of each pattern. This
file has the rules they share.

## Every gesture has a visible twin

| Gesture | Visible way |
|---|---|
| Swipe a row | The same action in the row's "more" button or on the detail screen |
| Swipe down to close | Close or Cancel |
| Pull to refresh | Automatic refresh, and a button where it matters |
| Pull a calendar open | A button with the word Month or Week |
| Hold | A "more" or Edit button |
| Pinch | Plus and minus, or a double tap |
| Drag to reorder | Move earlier and Move later |
| Swipe between pages or weeks | Dots or arrows that can be pressed |
| Shake | Undo as a button, and a switch that turns shaking off |

WCAG asks for most of this: a simple press instead of paths and several fingers (2.5.1), a way without dragging (2.5.7), a control
instead of shaking or tilting (2.5.4), and acting on release so that people can slide away and cancel (2.5.2).

## Do not take what belongs to the system

- The side edges belong to Back, the bottom edge to Home. Do not start your own swipe there.
- Do not give known gestures a new meaning.
- One direction, one owner. A row that swipes inside a carousel that swipes will fail for half the people.

## How a drag should feel

1. **Decide the direction first.** Wait for about 10 px, or what the library waits for, then lock to sideways or up and down. Scrolling wins a tie.
2. **Follow the finger exactly** while it moves. No easing on the drag itself.
3. **Resist at the end.** Past the limit it moves a fraction of the way and comes back.
4. **On release count speed and distance.** A quick flick is enough, and so is a slow drag past the half.
5. **Let people change their mind.** Going back before release cancels. A movement can be caught half way.
6. **Finish from where it is**, in the direction it was going, not from the start.

The figures are judgements. Try them with a thumb, not a mouse.

In React Native use `react-native-gesture-handler` with `react-native-reanimated`, so that the drag runs beside the app's own work.
On the web use pointer events, `touch-action` for the direction the browser keeps, pointer capture, and handle `pointercancel`.

## Motion on a phone

- **Direction explains structure.** Deeper goes sideways, a side task comes from below, an item grows from its row. Coming back
  runs the other way.
- **The system already moves screens and sheets.** Do not replace that with your own.
- **What happens often does not move.** Changing tabs, typing and opening a list row are instant or left to the system. In a bar you
  draw yourself a small marker may travel, but the page is there at once.
- **Short:** about 0.2 s for small things and 0.3 s for a sheet. Leaving is a little quicker than arriving.
- **Move position and opacity.** Fast screens leave about 8 ms for a frame, so animate on the native side, and animate the
  height of one thing at most.
- **Never queue.** A new press continues from the current place.
- Android's current look uses springs. Position may pass the end slightly, colour and fade never do.

**Reduced motion** means less movement, not less information. Slides and zooms become a short fade, loops stand still, and a row
under a finger may still follow it. Read the setting while the app runs, since people change it:

| Stack | Setting |
|---|---|
| React Native | `AccessibilityInfo.isReduceMotionEnabled()` and its `reduceMotionChanged` event. The hook in Reanimated only knows the value at launch |
| SwiftUI | `accessibilityReduceMotion` in the environment |
| Android | The animator duration scale. Compose animations follow it |
| Flutter | `MediaQuery.disableAnimationsOf(context)` |
| Web | `prefers-reduced-motion` |

## Haptics

| Moment | Kind |
|---|---|
| Something the person waited for has finished | Success |
| Refused, or it failed | Error, with the reason on the screen |
| A dragged thing snapped into place | A light impact |
| A value ticks past in a control you drew | Selection |
| A tap, scrolling, a new screen, an animation | None |
| A standard switch, slider or picker | None from you. The system plays its own |

Use the named kinds and keep their meaning, because people know them from the rest of the phone. On Android the named effects let each
phone play its own version. Avoid long buzzing. Give people a switch, and never let the vibration be the only message.
