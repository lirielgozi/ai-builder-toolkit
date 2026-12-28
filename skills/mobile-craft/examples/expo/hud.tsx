// hud: a short, silent note that a setting changed, such as "Silent on". Nothing to press.
// The real system HUD belongs to the system. This is your own, inside your app, below the camera cutout.
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColours, useReduceMotion } from './shared';

const STAY = 1800; // a judgement: a few words are read in under two seconds

export function Hud({ text, onHide }: { text: string | null; onHide: () => void }) {
  const c = useColours();
  const insets = useSafeAreaInsets();
  const still = useReduceMotion();

  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(onHide, STAY);
    return () => clearTimeout(timer);
  }, [text, onHide]);

  if (!text) return null;
  return (
    <Animated.View
      key={text}
      pointerEvents="none"
      entering={still ? FadeIn.duration(120) : FadeInUp.duration(200)}
      exiting={FadeOut.duration(160)}
      // Not read out: the control that was pressed already says its new state. For a change that came from
      // somewhere else, also call AccessibilityInfo.announceForAccessibility.
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.hud, { top: insets.top + 8, backgroundColor: c.solid }]}>
      <Text style={[styles.text, { color: c.onSolid }]}>{text}</Text>
    </Animated.View>
  );
}

/** Example. The switch keeps showing the state after the HUD has gone, so nothing depends on seeing it. */
export function HudExample() {
  const c = useColours();
  const [quiet, setQuiet] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const hide = useCallback(() => setNote(null), []);
  return (
    <View style={{ flex: 1, backgroundColor: c.page, justifyContent: 'center' }}>
      <View style={styles.row}>
        <Text style={{ flex: 1, fontSize: 17, color: c.ink }}>Quiet mode</Text>
        <Switch
          accessibilityLabel="Quiet mode"
          value={quiet}
          onValueChange={(on) => {
            setQuiet(on);
            setNote(on ? 'Quiet mode on' : 'Quiet mode off');
          }}
        />
      </View>
      <Hud text={note} onHide={hide} />
    </View>
  );
}

const styles = StyleSheet.create({
  hud: { position: 'absolute', alignSelf: 'center', minHeight: 44, maxWidth: '90%', borderRadius: 22,
    paddingHorizontal: 20, paddingVertical: 10, justifyContent: 'center' },
  text: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: 16 },
});
