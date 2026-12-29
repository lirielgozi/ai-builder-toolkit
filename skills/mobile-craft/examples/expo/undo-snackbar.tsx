// undo-snackbar: remove at once, offer Undo, and delete for real only when the chance has passed.
// iOS has no system snackbar. There this is a small banner above the tab bar.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton, useColours, useReduceMotion, useScreenReader } from './shared';

type Row = { id: string };
type Pending<T> = { item: T; index: number };

/**
 * `commit` is the real deletion, such as the call to your server. It runs when the message closes,
 * when another item is removed, when the app goes to the background and when the screen closes.
 * It must handle its own failure and tell the person.
 */
export function useUndoableList<T extends Row>(start: T[], commit: (item: T) => void) {
  const [items, setItems] = useState(start);
  const [pending, setPending] = useState<Pending<T> | null>(null);
  const waiting = useRef<Pending<T> | null>(null);
  const commitNow = useRef(commit);
  useEffect(() => {
    commitNow.current = commit;
  }, [commit]);

  const settle = useCallback(() => {
    const last = waiting.current;
    waiting.current = null;
    setPending(null);
    if (last) commitNow.current(last.item);
  }, []);

  const remove = useCallback((id: string) => {
    const index = items.findIndex((item) => item.id === id);
    const item = items[index];
    if (!item) return;
    settle();
    waiting.current = { item, index };
    setPending(waiting.current);
    setItems((now) => now.filter((other) => other.id !== id));
  }, [items, settle]);

  const undo = useCallback(() => {
    const last = waiting.current;
    if (!last) return;
    waiting.current = null;
    setPending(null);
    setItems((now) => [...now.slice(0, last.index), last.item, ...now.slice(last.index)]);
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') settle();
    });
    return () => {
      sub.remove();
      settle();
    };
  }, [settle]);

  return { items, setItems, pending, remove, undo, settle };
}

const STAY = 6000; // a judgement: long enough to read, reach and press

type Props = {
  /** Null hides it. Give it a new `id` for each message, so the time starts again. */
  message: { id: string; text: string } | null;
  onUndo: () => void;
  onClose: () => void;
  /** Height of whatever sits at the bottom, such as a tab bar drawn by you. */
  above?: number;
};

export function UndoSnackbar({ message, onUndo, onClose, above = 0 }: Props) {
  const c = useColours();
  const insets = useSafeAreaInsets();
  const still = useReduceMotion();
  const reader = useScreenReader();
  const id = message?.id;
  const text = message?.text;

  useEffect(() => {
    if (!id || !text) return;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`${text}. Undo is available.`);
    // With a screen reader it stays until it is closed. Finding the button takes longer.
    if (reader) return;
    const timer = setTimeout(onClose, STAY);
    return () => clearTimeout(timer);
  }, [id, text, reader, onClose]);

  if (!message) return null;
  return (
    <Animated.View
      key={message.id}
      entering={still ? FadeIn.duration(120) : FadeInDown.duration(220)}
      exiting={FadeOut.duration(140)}
      style={[styles.bar, { backgroundColor: c.solid, bottom: above + insets.bottom + 12 }]}>
      <Text accessibilityLiveRegion="polite" style={[styles.text, { color: c.onSolid }]}>{message.text}</Text>
      <View style={styles.actions}>
        <BarButton label="Undo" colour={c.onSolidAccent} onPress={onUndo} />
        {reader && <BarButton label="Close" colour={c.onSolid} onPress={onClose} />}
      </View>
    </Animated.View>
  );
}

function BarButton({ label, colour, onPress }: { label: string; colour: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.press}>
      <Text style={[styles.pressText, { color: colour }]}>{label}</Text>
    </Pressable>
  );
}

/** Example. */
export function UndoSnackbarExample() {
  const c = useColours();
  const { items, pending, remove, undo, settle } = useUndoableList(
    [{ id: 'a', name: 'Water the beans' }, { id: 'b', name: 'Thin the carrots' }],
    (item) => console.log('Delete on the server', item.id),
  );
  return (
    <View style={{ flex: 1, padding: 16, gap: 8, backgroundColor: c.page }}>
      {items.map((item) => (
        <View key={item.id} style={{ gap: 4 }}>
          <Text style={{ fontSize: 17, color: c.ink }}>{item.name}</Text>
          <AppButton kind="quiet" label="Delete" spoken={`Delete ${item.name}`} onPress={() => remove(item.id)} />
        </View>
      ))}
      <UndoSnackbar
        message={pending && { id: pending.item.id, text: `${pending.item.name} deleted` }}
        onUndo={undo}
        onClose={settle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Wraps, so at a large text size the button moves under the message.
  bar: { position: 'absolute', start: 16, end: 16, maxWidth: 560, minHeight: 56, borderRadius: 14, paddingStart: 16,
    paddingEnd: 4, paddingVertical: 4, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
    justifyContent: 'space-between' },
  text: { fontSize: 16, flexShrink: 1, paddingVertical: 8 },
  actions: { flexDirection: 'row' },
  press: { minHeight: 48, minWidth: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  pressText: { fontSize: 16, fontWeight: '700' },
});
