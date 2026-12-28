// pull-to-refresh: a shortcut for data that also refreshes by itself. The old rows stay while it works
// and stay when it fails, with their age in view.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { AppButton, useColours } from './shared';

type Reading = { id: string; name: string; value: string };
type Props = { load: () => Promise<Reading[]>; first: Reading[]; firstTime: Date };

export function RefreshList({ load, first, firstTime }: Props) {
  const c = useColours();
  const [rows, setRows] = useState(first);
  const [time, setTime] = useState(firstTime);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const running = useRef(false);

  const refresh = useCallback(async (asked: boolean) => {
    if (running.current) return;
    running.current = true;
    if (asked) setBusy(true); // no spinner for work nobody asked for
    try {
      setRows(await load());
      setTime(new Date());
      setFailed(false);
      if (asked) AccessibilityInfo.announceForAccessibility('Readings updated');
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, [load]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh(false);
    });
    return () => sub.remove();
  }, [refresh]);

  const clock = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.page }}
      data={rows}
      keyExtractor={(row) => row.id}
      refreshControl={<RefreshControl refreshing={busy} onRefresh={() => void refresh(true)} tintColor={c.accent} colors={[c.accent]} progressBackgroundColor={c.surface} />}
      ListHeaderComponent={
        <View style={styles.head}>
          <Text accessibilityLiveRegion="polite" style={{ flexShrink: 1, fontSize: 15, color: c.muted }}>
            {failed ? `Could not refresh. Showing ${clock}` : `Updated ${clock}`}
          </Text>
          <AppButton kind="quiet" label={failed ? 'Try again' : 'Refresh'} busy={busy} onPress={() => void refresh(true)} />
        </View>
      }
      renderItem={({ item }) => (
        <View style={[styles.row, { backgroundColor: c.surface, borderBottomColor: c.line }]}>
          <Text style={{ flexShrink: 1, fontSize: 17, color: c.ink }}>{item.name}</Text>
          <Text style={{ fontSize: 17, color: c.muted }}>{item.value}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', paddingStart: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, minHeight: 56, padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth },
});
