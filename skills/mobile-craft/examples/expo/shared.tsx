// Shared by the recipes: colours for light and dark, a button with a full size target, and live
// reads of two system settings. Replace the colours with your project's own.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, useColorScheme } from 'react-native';

const light = {
  page: '#eef2f1', surface: '#ffffff', sunk: '#e1e8e6', ink: '#14211e', muted: '#52605c',
  line: '#d3dcd9', accent: '#1f6650', onAccent: '#ffffff', danger: '#b3261e', onDanger: '#ffffff', heart: '#c81e1e',
  solid: '#1b2a26', onSolid: '#ffffff', onSolidAccent: '#a5e3cb',
};
const dark: typeof light = {
  page: '#0f1614', surface: '#1a2320', sunk: '#26312e', ink: '#ecf2f0', muted: '#a8b6b1',
  line: '#34413d', accent: '#7fd0b1', onAccent: '#08251b', danger: '#ff6b5e', onDanger: '#3a0805', heart: '#ff5a4f',
  solid: '#e4ece9', onSolid: '#14211e', onSolidAccent: '#1f6650',
};
export type Colours = typeof light;

/** Needs "userInterfaceStyle": "automatic" in app.json, or the app stays light. */
export function useColours(): Colours {
  return useColorScheme() === 'dark' ? dark : light;
}

type Flag = 'reduceMotionChanged' | 'screenReaderChanged';
function useSetting(event: Flag, read: () => Promise<boolean>) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    read().then((value) => live && setOn(value));
    const sub = AccessibilityInfo.addEventListener(event, setOn);
    return () => {
      live = false;
      sub.remove();
    };
  }, [event, read]);
  return on;
}
const readMotion = () => AccessibilityInfo.isReduceMotionEnabled();
const readReader = () => AccessibilityInfo.isScreenReaderEnabled();

/** Follows a change while the app is open. Reanimated's own hook only knows the value at launch. */
export const useReduceMotion = () => useSetting('reduceMotionChanged', readMotion);
export const useScreenReader = () => useSetting('screenReaderChanged', readReader);

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'main' | 'quiet' | 'danger';
  disabled?: boolean;
  busy?: boolean;
  /** Only when the visible words are not enough, such as "Remove" repeated in a grid. */
  spoken?: string;
};

/** 48 high satisfies both platforms. The height is a minimum, so large text can grow the button. */
export function AppButton({ label, onPress, kind = 'main', disabled, busy, spoken }: ButtonProps) {
  const c = useColours();
  const back = kind === 'main' ? c.accent : kind === 'danger' ? c.danger : 'transparent';
  const front = kind === 'main' ? c.onAccent : kind === 'danger' ? c.onDanger : c.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      accessibilityState={{ disabled: !!disabled || !!busy, busy: !!busy }}
      disabled={disabled || busy}
      onPress={onPress}
      android_ripple={{ color: c.line }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: back, opacity: disabled || busy ? 0.55 : pressed ? 0.8 : 1 },
      ]}>
      <Text style={[styles.label, { color: front }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, minWidth: 48, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  label: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
});
