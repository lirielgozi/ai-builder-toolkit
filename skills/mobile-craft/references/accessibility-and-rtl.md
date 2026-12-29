# Large text, screen readers and right to left

Read this before calling a real app done, and at the start when a language runs right to left.

Contents: [Large text](#large-text) · [Colour and dark mode](#colour-and-dark-mode) · [Screen readers](#voiceover-and-talkback) ·
[Try it by hand](#try-it-by-hand) · [Right to left](#right-to-left) · [Hebrew](#hebrew)

## Large text

Many people enlarge the text on their phone. On iOS body text grows from 17 to 53 pt, on Android everything can grow to 200 percent.

- Use the named text styles of the platform, or let sizes scale. The names carry the scaling.
- **No fixed heights around text.** Use minimum heights and padding.
- **Rows stack when they run out of width:** the value goes under the label, two buttons go on two lines, the icon goes above.
- Design three sizes of each screen: normal, 200 percent, and the largest on iOS.
- Never turn scaling off. In React Native `maxFontSizeMultiplier` is only for places that break, such as a badge, and never for
  content.
- Avoid thin weights and long lines in capitals.

| Stack | To change the layout at large sizes |
|---|---|
| React Native | `useWindowDimensions().fontScale`, or simply `flexWrap` |
| SwiftUI | `dynamicTypeSize` in the environment, or `ViewThatFits` |
| Compose | `LocalDensity.current.fontScale`, or `FlowRow` |
| Flutter | `MediaQuery.textScalerOf(context)`, or `Wrap` |
| Web | Sizes in `rem`, and `flex-wrap` |

## Colour and dark mode

- Normal text needs a contrast of 4.5 to 1, large text and icons 3 to 1, in both themes.
- Follow the system theme. If there is a switch in the app, its default is "System".
- Dark is designed, not inverted. Higher surfaces are lighter. White pictures are dimmed a little.
- Use names for roles, such as surface, label and line, and no fixed colour inside a component.
- Never by colour alone. Add a word, a shape or a filled icon.
- Look at the launch screen in dark too, and on iOS try it with increased contrast and reduced transparency.

## VoiceOver and TalkBack

- **Each control has a name, a role and a state.** The name says the result: "Add to list", not "plus". Leave out the word button.
- **Repeated buttons say which one:** "Delete Beetroot", not three times "Delete".
- **One row is one stop.** Its hidden actions are offered as custom actions of the row, or through a "more" button.
- Decoration is hidden. A picture that says something is described.
- Reading order follows the screen, in the direction of the language.
- Each screen has a title that is a real heading.
- **When a sheet opens, focus goes in. When it closes, focus returns** to what opened it. After a deletion, focus goes to a
  neighbour, the list or Undo, never to nowhere.
- **Announce what changes away from the focus:** "3 results", "Not saved". Politely, once.
- Nothing important disappears on a timer. Pause it, or keep the news somewhere else too.

| Need | React Native | Web |
|---|---|---|
| Name | `accessibilityLabel` | Visible text, or `aria-label` |
| Role | `accessibilityRole` | The right element |
| State | `accessibilityState` | `aria-pressed`, `aria-expanded`, `aria-current` |
| Row actions | `accessibilityActions` with `onAccessibilityAction` | A menu button |
| Announce | `AccessibilityInfo.announceForAccessibility`, or `accessibilityLiveRegion` on Android | `role="status"` that is in the page from the start |
| Hide | `accessibilityElementsHidden` on iOS **and** `importantForAccessibility` on Android | `aria-hidden`, or `inert` when it can be pressed |

## Try it by hand

Finish the main task once in each of these ways. No automatic check finds what this finds.

1. With VoiceOver or TalkBack and the screen covered.
2. With the largest text.
3. With reduced motion.
4. With a keyboard or Switch Access.
5. Outside, in sunlight, with one hand.

## Right to left

For Hebrew and Arabic the whole layout is mirrored, not only the text.

- **Use start and end, never left and right**, from the first line of code. React Native: `marginStart`, `start`, `borderTopStartRadius`.
  Web: `margin-inline-start`, `inset-inline-end`. Flutter: `EdgeInsetsDirectional`. SwiftUI: leading and trailing. Compose: start and end.
- **Mirror:** the order of the layout, the back arrow, chevrons, the side of swipe actions, the corner of a badge, the order of steps.
- **Do not mirror:** photos, logos, clocks, play buttons, digits, phone and card numbers, and controls that mean a real direction.
- **Back points right**, and the iOS edge swipe starts at the other side.
- **Progress bars differ.** Apple turns them around. Material keeps the straight bar left to right in Hebrew. Use the platform's part
  and leave it alone. On the web choose one way, use it everywhere, and ask a native reader.
- **Mixed text:** isolate names, codes, prices and addresses inside a sentence. Web: `<bdi>` or `dir="auto"`. Elsewhere use the platform's
  bidi formatter, or the isolate characters U+2068 and U+2069. Without it the punctuation jumps to the wrong end.
- **Fields that stay left to right** in the form: email, web address, phone, card, code. Their label and error follow the interface.
- **Drags use a sign.** A swipe that opens to the left in English opens to the right in Hebrew. Movement in pixels does not mirror by itself.

| Stack | How to turn it on |
|---|---|
| Expo | On by default from SDK 58, also in Expo Go. On iOS the language must be in the app's `supportedLocales`. To try it without changing the phone's language, set `forcesRTL` in the `expo-localization` plugin. Before SDK 58 Expo Go had it off |
| SwiftUI, Compose, Flutter | Follows the language of the app when it is translated. Android also needs `supportsRtl` in the manifest |
| Web | `<html lang="he" dir="rtl">` |

## Hebrew

- Ordinary digits, 0 to 9, written left to right inside the sentence.
- There are no capitals, so Hebrew looks small beside Latin. Add about 2 pt where both stand together. Labels in capitals with wide
  spacing have no Hebrew version, so choose another way to mark them.
- Check that the font has Hebrew letters. If not, the phone takes another font and the weight and height change.
- Buttons in Hebrew often address one gender. Prefer forms that suit everyone, such as a noun or an infinitive: "שמירה", "שליחת קוד".
- Plurals have more than one form. Use the plural rules of the translation library and not "add an ending".
- Test with real Hebrew from a native reader, not with mirrored English. Look at one screen with a long name, one with a price and one
  with an address.

A code screen in Hebrew on the web:

```html
<html lang="he" dir="rtl">
<h1>הקוד שקיבלת</h1>
<p>שלחנו 6 ספרות למספר שמסתיים ב־<bdi>42</bdi>.</p>
<label for="code">קוד</label>
<input id="code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" aria-describedby="error">
<p id="error" role="alert"></p>
<button>המשך</button>
<button type="button">שליחת קוד חדש</button>
```
