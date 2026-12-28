# Forms and the keyboard

Read this for any screen where people type, sign in or meet the app for the first time. The patterns `keyboard-form`,
`one-time-code` and `permission-ask` are described in `patterns.md`.

Contents: [Fewer fields](#fewer-fields-first) · [Field types](#ask-for-the-right-keyboard) · [Keyboard](#keep-field-and-button-in-view) ·
[Labels and errors](#labels-and-errors) · [Several steps](#several-steps) · [Codes](#codes) · [Signing in](#signing-in) · [First run](#first-run) · [Permissions](#permissions)

## Fewer fields first

Typing on a phone is slow. Before you lay out a form, go through each field and ask whether it can be a picker, a scan, the
current place, a sensible default, or a question for later. Do not ask twice for something in the same flow (WCAG 3.3.7).

## Ask for the right keyboard

| Field | Web | React Native | iOS native | Android native |
|---|---|---|---|---|
| Name | `autocomplete="name"` | `autoComplete="name"` | name content type | person name autofill |
| Email | `type="email" autocomplete="email"` | `inputMode="email" autoComplete="email" autoCapitalize="none"` | email keyboard and content type | email type and autofill |
| Phone | `type="tel" autocomplete="tel"` | `inputMode="tel" autoComplete="tel"` | phone pad and content type | phone |
| Whole number | `inputmode="numeric"` | `inputMode="numeric"` | number pad | number |
| Amount | `inputmode="decimal"` | `inputMode="decimal"` | decimal pad | decimal |
| Code | `inputmode="numeric" autocomplete="one-time-code"` | `inputMode="numeric" autoComplete="one-time-code"` | one time code content type | SMS code autofill |
| New password | `autocomplete="new-password"` | `autoComplete="new-password"` | new password | new password |
| Password | `autocomplete="current-password"` | `autoComplete="current-password"` | password | Credential Manager |

A phone, card or plot number is text that happens to be digits. Do not use a number field with arrows, which also drops a zero at
the start.

## Keep field and button in view

| Stack | How |
|---|---|
| Expo, React Native | `KeyboardAvoidingView` with a `behavior` on **both** platforms. Android apps are edge to edge there, so the window no longer shrinks. Under a header, pass its height as `keyboardVerticalOffset`. For long forms use `react-native-keyboard-controller`, which Expo Go does not include |
| SwiftUI | It moves content by itself. Keep the button in a bottom safe area inset |
| Compose | `imePadding()` on the content that must move |
| Flutter | `Scaffold` makes room unless `resizeToAvoidBottomInset` is off |
| Web app | `interactive-widget=resizes-content` in the viewport tag. Safari on iPhone has it from version 27.3. Before that only the visual viewport shrinks, so fit the form to `visualViewport` in script, as the recipe does |

- Scroll so that the **label** is visible above the keyboard, not only the field.
- The return key says what it does: Next, Search, Send, Done. Next goes to the next field.
- A press on the button works at the first try while the keyboard is open. In React Native that needs
  `keyboardShouldPersistTaps="handled"` on the scroll view.
- Leave some way to close the keyboard: a drag, a press outside or Done.

## Labels and errors

- The label stays above the field. A placeholder disappears just when people need it.
- Say the format before, not after: "Plot number, on the sign at your gate".
- Check when people leave a field or press the button, not while they type. Clear the message as soon as it is right.
- The message sits at the field and says what to write. Focus goes to the first wrong field.
- After a failed send, everything typed is still there and the button says Try again.
- The button stays pressable and explains what is missing. A grey button with no reason leaves people stuck.
- While it sends: same place, "Saving", second press ignored. On success say what happens next.

## Several steps

One question or one small group for each screen, each with its own title. Back goes one step back and keeps every answer. On a new
step, focus goes to its title or first field. Say how many steps there are when it is more than two. Name and phone fit on one screen,
and the code comes on the next.

## Codes

One real field. Autofill and paste need it, and so does a screen reader. If the design shows separate boxes, draw them behind one
field. Accept a space or a dash in the pasted code and remove it. Check by itself once, keep the code after a mistake, and offer
a new one after a short wait. Count the wait from the clock, since timers stop while people read the message. In a web app, Chrome on
Android can read the code through the WebOTP call in the recipe, if the message ends with a line for your domain. Say where it was sent with the last digits only, and let people correct the number.

The code in the message is only half of the safety. The server decides, limits the tries and lets a code expire. For rules on that, use
`secure-by-design` when it is installed.

## Signing in

- Let people in first when the app makes sense without an account. Apple can refuse an app that asks for a login it does not need.
- Offer what the phone knows: passkeys, saved passwords, its own unlock.
- Do not make people remember or copy something without another way (WCAG 3.3.8). Paste always works.
- Social login on iOS usually means that another private choice must be offered too.
- An account that can be made in the app can be deleted in the app. Both stores ask for it.

## First run

- The first screen has something to do. Skip the slides that explain it.
- Teach in place, one tip at a time, beside the thing it is about.
- The launch screen looks like the empty first screen, in both themes, with no text and no logo on iOS.
- Ask for a rating after a success, never on the first day, and only with the system's own question.

## Permissions

- Ask from the control that needs it, with the reason next to it in one line.
- **A screen of your own before the question is risky.** Apple allows one button that leads straight to the system question, not
  named "Allow", and no way out from that screen. Google wants people to be able to say no there. Asking from a switch or a button
  in the content avoids the conflict.
- After "no", the feature explains itself in place and links to Settings. Everything else works.
- Never copy the look of the system question, and never offer a reward for tracking.
