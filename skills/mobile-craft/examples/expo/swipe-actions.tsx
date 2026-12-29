// swipe-actions: quick actions behind a row, with the same actions in a visible "more" button and as
// screen reader actions, and Undo after deleting. "More" opens the action sheet to save a second part. The
// system menu is closer to iOS habit, so use it if the project has one.
import { useCallback } from 'react';
import { I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { useActionSheet } from './action-sheet';
import { useColours, useReduceMotion } from './shared';
import { UndoSnackbar, useUndoableList } from './undo-snackbar';

type Job = { id: string; title: string; when: string; done: boolean };

const JOBS: Job[] = [
  { id: '1', title: 'Water the tomatoes', when: 'Bed 2, before 09:00', done: false },
  { id: '2', title: 'Pick the courgettes', when: 'Bed 4, today', done: false },
  { id: '3', title: 'Tie up the climbing beans along the back fence', when: 'Bed 1, by Friday', done: false },
];

/** Needs GestureHandlerRootView above it. Expo Router already puts one there. */
export function SwipeList() {
  const c = useColours();
  const still = useReduceMotion();
  const { show, sheet } = useActionSheet();
  const { items, setItems, pending, remove, undo, settle } = useUndoableList(JOBS, (job) =>
    console.log('Delete on the server', job.id),
  );
  const toggle = useCallback(
    (id: string) => setItems((now) => now.map((job) => (job.id === id ? { ...job, done: !job.done } : job))),
    [setItems],
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <Animated.FlatList
        data={items}
        keyExtractor={(job) => job.id}
        itemLayoutAnimation={still ? undefined : LinearTransition.duration(220)}
        renderItem={({ item }) => (
          <Animated.View exiting={FadeOut.duration(140)}>
            <JobRow
              job={item}
              onDone={() => toggle(item.id)}
              onDelete={() => remove(item.id)}
              onMore={() =>
                show({
                  title: item.title,
                  choices: [
                    { label: 'Delete', destructive: true, onPress: () => remove(item.id) },
                    { label: item.done ? 'Mark as not done' : 'Mark as done', onPress: () => toggle(item.id) },
                  ],
                })
              }
            />
          </Animated.View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: c.muted }]}>Nothing left to do today.</Text>}
      />
      <UndoSnackbar
        message={pending && { id: pending.item.id, text: `${pending.item.title} deleted` }}
        onUndo={undo}
        onClose={settle}
      />
      {sheet}
    </View>
  );
}

type RowProps = { job: Job; onDone: () => void; onDelete: () => void; onMore: () => void };

function JobRow({ job, onDone, onDelete, onMore }: RowProps) {
  const c = useColours();
  const doneLabel = job.done ? 'Not done' : 'Done';
  const actions = (_progress: unknown, _translation: unknown, row: SwipeableMethods) => (
    // Hidden from the screen reader, which has the same two as actions of the row.
    <View style={styles.actions} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SwipeButton label={doneLabel} back={c.accent} front={c.onAccent} onPress={() => { row.close(); onDone(); }} />
      <SwipeButton label="Delete" back={c.danger} front={c.onDanger} onPress={onDelete} />
    </View>
  );
  return (
    <ReanimatedSwipeable
      // Left and right are real sides in this component, so the end of the row is chosen by hand.
      renderRightActions={I18nManager.isRTL ? undefined : actions}
      renderLeftActions={I18nManager.isRTL ? actions : undefined}
      friction={1}
      overshootRight={false}
      overshootLeft={false}>
      <View style={[styles.row, { backgroundColor: c.surface, borderBottomColor: c.line }]}>
        <View
          style={styles.words}
          accessible
          accessibilityLabel={`${job.title}, ${job.when}${job.done ? ', done' : ''}`}
          accessibilityActions={[{ name: 'done', label: doneLabel }, { name: 'delete', label: 'Delete' }]}
          onAccessibilityAction={({ nativeEvent }) => (nativeEvent.actionName === 'delete' ? onDelete() : onDone())}>
          <Text style={[styles.title, { color: c.ink }, job.done && styles.struck]}>{job.title}</Text>
          <Text style={[styles.when, { color: c.muted }]}>{job.when}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`More for ${job.title}`} onPress={onMore} style={styles.more}>
          {[0, 1, 2].map((dot) => <View key={dot} style={[styles.dot, { backgroundColor: c.muted }]} />)}
        </Pressable>
      </View>
    </ReanimatedSwipeable>
  );
}

function SwipeButton({ label, back, front, onPress }: { label: string; back: string; front: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.swipe, { backgroundColor: back }]}>
      <Text style={{ color: front, fontSize: 15, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingStart: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  words: { flex: 1, paddingVertical: 12, gap: 2 },
  title: { fontSize: 17 },
  struck: { textDecorationLine: 'line-through' },
  when: { fontSize: 15 },
  more: { width: 48, minHeight: 48, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 4, height: 4, borderRadius: 2 },
  actions: { flexDirection: 'row' },
  swipe: { minWidth: 88, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 17, padding: 32, textAlign: 'center' },
});
