// haptic-feedback: four meanings and no more. Always beside something visible, because a phone may be
// in low power mode, have vibration turned off, or lie on a table.
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let allowed = true;
/** Connect this to a "Vibration" switch in your settings screen. */
export function allowHaptics(value: boolean) {
  allowed = value;
}

function play(ios: () => Promise<void>, android: Haptics.AndroidHaptics) {
  if (!allowed) return;
  if (Platform.OS === 'ios') ios().catch(() => {});
  // The named Android effects let each phone play its own version.
  if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(android).catch(() => {});
}

export const haptic = {
  /** A value ticks past, such as a stepper drawn by you. Standard switches and pickers play their own. */
  tick: () => play(Haptics.selectionAsync, Haptics.AndroidHaptics.Segment_Tick),
  /** A dragged thing snapped into place. */
  snap: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), Haptics.AndroidHaptics.Gesture_End),
  /** The thing the person asked for has really finished. */
  success: () => play(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), Haptics.AndroidHaptics.Confirm),
  /** Refused. Say why on screen as well. */
  refused: () => play(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error), Haptics.AndroidHaptics.Reject),
};
