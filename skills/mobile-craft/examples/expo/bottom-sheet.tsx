// bottom-sheet: a short side task over the screen. The native sheet on both platforms, with its own drag,
// scrim, system back and reduced motion. Choices are kept when it is swiped away, so nothing is lost.
import { BottomSheet } from '@expo/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { AppButton, useColours } from './shared';

type Filters = { mine: boolean; due: boolean };

export function FilterSheet() {
  const c = useColours();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState<Filters>({ mine: false, due: false });
  const [draft, setDraft] = useState(used); // lives out here, so closing the sheet does not lose it
  const count = Number(used.mine) + Number(used.due);

  const row = (key: keyof Filters, label: string) => (
    <View style={styles.row}>
      <Text style={[styles.text, { color: c.ink }]}>{label}</Text>
      <Switch accessibilityLabel={label} value={draft[key]} onValueChange={(on) => setDraft({ ...draft, [key]: on })} />
    </View>
  );

  return (
    <View style={{ padding: 16 }}>
      <AppButton kind="quiet" label={count ? `Filters, ${count} on` : 'Filters'} onPress={() => setOpen(true)} />
      <BottomSheet isPresented={open} onDismiss={() => setOpen(false)} snapPoints={['half', 'full']} containerColor={c.surface}>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={styles.head}>
            <Text accessibilityRole="header" style={[styles.title, { color: c.ink }]}>Filters</Text>
            {/* A visible way out. Swiping down is the shortcut. */}
            <AppButton kind="quiet" label="Close" onPress={() => setOpen(false)} />
          </View>
          {row('mine', 'Only my jobs')}
          {row('due', 'Only what is due today')}
          <AppButton label="Show jobs" onPress={() => { setUsed(draft); setOpen(false); }} />
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 22, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  text: { flex: 1, fontSize: 17 },
});
