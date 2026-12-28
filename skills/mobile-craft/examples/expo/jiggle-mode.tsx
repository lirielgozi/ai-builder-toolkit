// jiggle-mode: hold a tile, or press Edit, to rearrange and remove. Moving uses buttons, so it works
// without dragging. If you add dragging with a library, keep the buttons.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation, LinearTransition, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming,
  ZoomIn, ZoomOut,
} from 'react-native-reanimated';

import { AppButton, useColours, useReduceMotion } from './shared';
import { UndoSnackbar, useUndoableList } from './undo-snackbar';

type Tile = { id: string; name: string };
const TILES: Tile[] = ['Beds', 'Seeds', 'Water', 'Harvest', 'Tools', 'Compost'].map((name) => ({ id: name, name }));

export function JiggleGrid() {
  const c = useColours();
  const still = useReduceMotion();
  const [editing, setEditing] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const { items, setItems, pending, remove, undo, settle } = useUndoableList(TILES, (tile) =>
    console.log('Save without', tile.id),
  );
  const place = items.findIndex((tile) => tile.id === chosen);
  const stop = () => {
    setEditing(false);
    setChosen(null);
  };

  useEffect(() => {
    if (!editing) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      stop();
      return true; // leave edit mode first, the screen after that
    });
    return () => sub.remove();
  }, [editing]);

  const move = (step: 1 | -1) => {
    const to = place + step;
    if (place < 0 || to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(place, 1));
    setItems(next);
    AccessibilityInfo.announceForAccessibility(`Place ${to + 1} of ${items.length}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <View style={styles.top}>
        <Text accessibilityRole="header" style={[styles.heading, { color: c.ink }]}>Garden</Text>
        <AppButton kind="quiet" label={editing ? 'Done' : 'Edit'} onPress={() => (editing ? stop() : setEditing(true))} />
      </View>
      <ScrollView contentContainerStyle={styles.grid}>
        {items.map((tile, index) => (
          <Animated.View key={tile.id} style={styles.cell} layout={still ? undefined : LinearTransition.duration(220)}>
            <Wobble on={editing && !still} index={index}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: editing && chosen === tile.id }}
                accessibilityHint={editing ? 'Selects it, so you can move it' : undefined}
                onLongPress={() => {
                  setEditing(true);
                  setChosen(tile.id);
                }}
                onPress={() => (editing ? setChosen(tile.id) : console.log('Open', tile.name))}
                style={[styles.tile, { backgroundColor: c.surface, borderColor: editing && chosen === tile.id ? c.accent : c.line }]}>
                <Text style={{ fontSize: 17, color: c.ink, textAlign: 'center' }}>{tile.name}</Text>
              </Pressable>
              {editing && (
                <Animated.View entering={still ? undefined : ZoomIn.duration(160)} exiting={still ? undefined : ZoomOut.duration(120)} style={styles.corner}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${tile.name}`} onPress={() => { setChosen(null); remove(tile.id); }} style={styles.badgeTarget}>
                    <View style={[styles.badge, { backgroundColor: c.solid }]}>
                      <View style={[styles.minus, { backgroundColor: c.onSolid }]} />
                    </View>
                  </Pressable>
                </Animated.View>
              )}
            </Wobble>
          </Animated.View>
        ))}
      </ScrollView>
      {editing && (
        <View style={styles.moves}>
          <AppButton kind="quiet" label="Move earlier" disabled={place < 1} onPress={() => move(-1)} />
          <AppButton kind="quiet" label="Move later" disabled={place < 0 || place === items.length - 1} onPress={() => move(1)} />
        </View>
      )}
      <UndoSnackbar
        above={editing ? 72 : 0}
        message={pending && { id: pending.item.id, text: `${pending.item.name} removed` }}
        onUndo={undo}
        onClose={settle}
      />
    </View>
  );
}

/** Tilts about one degree each way. Neighbours start in opposite directions, so they do not move as a block. */
function Wobble({ on, index, children }: { on: boolean; index: number; children: React.ReactNode }) {
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (!on) {
      cancelAnimation(tilt);
      tilt.value = withTiming(0, { duration: 120 });
      return;
    }
    const side = index % 2 ? 1 : -1;
    // `on` already follows the live setting, so Reanimated must not apply the value from launch.
    const step = { duration: 130, reduceMotion: ReduceMotion.Never };
    tilt.value = withRepeat(
      withSequence(withTiming(side * 1.2, step), withTiming(side * -1.2, step)), -1, true, undefined, ReduceMotion.Never,
    );
    return () => cancelAnimation(tilt);
  }, [on, index, tilt]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingStart: 16, paddingEnd: 4 },
  heading: { fontSize: 28, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  cell: { width: '50%', padding: 12 },
  tile: { minHeight: 96, borderRadius: 20, borderWidth: 2, padding: 12, alignItems: 'center', justifyContent: 'center' },
  corner: { position: 'absolute', top: -20, start: -20 },
  badgeTarget: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  minus: { width: 12, height: 2.5, borderRadius: 1 },
  moves: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: 12 },
});
