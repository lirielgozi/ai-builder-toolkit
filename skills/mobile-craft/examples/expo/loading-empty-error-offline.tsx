// loading-empty-error-offline: one screen, every state. Saved rows come first. A skeleton appears only when
// there is nothing saved and the wait is long enough to notice.
import { useNetworkState } from 'expo-network';
import { useCallback, useEffect, useState } from 'react';
import { AppState, FlatList, StyleSheet, Text, View } from 'react-native';

import { AppButton, useColours } from './shared';

export type Bed = { id: string; name: string; crop: string; waiting?: boolean }; // waiting: changed here, not sent yet
export type Saved = { beds: Bed[]; at: Date };

type Props = {
  /** What the phone kept from last time, or null. It may arrive a moment later. */
  saved: Saved | null;
  load: () => Promise<Bed[]>;
  keep: (next: Saved) => void;
  onAdd: () => void;
};

export function BedList({ saved, load, keep, onAdd }: Props) {
  const c = useColours();
  const offline = useNetworkState().isConnected === false; // undefined means not known yet
  const [fresh, setFresh] = useState<Saved | null>(null);
  const data = fresh ?? saved;
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);

  const refresh = useCallback(async () => {
    setFailed(false);
    try {
      const next = { beds: await load(), at: new Date() };
      setFresh(next);
      keep(next);
    } catch {
      setFailed(true);
    }
  }, [load, keep]);

  useEffect(() => {
    if (offline) return;
    void refresh(); // also when the connection returns
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => sub.remove();
  }, [offline, refresh]);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!data) {
    if (offline) {
      return <Message title="You are offline" text="Your beds have not been saved on this phone yet. They load when you are connected." />;
    }
    if (failed) {
      return <Message title="The beds did not load" text="Nothing is lost. The garden service did not answer." button="Try again" onPress={() => void refresh()} />;
    }
    return slow ? <Skeleton /> : null;
  }

  const clock = data.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const line = offline ? `Offline. Saved at ${clock}` : failed ? `Could not refresh. Saved at ${clock}` : null;
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.page }}
      contentContainerStyle={{ flexGrow: 1 }}
      data={data.beds}
      keyExtractor={(bed) => bed.id}
      ListHeaderComponent={
        // A quiet line and not an alert. People can keep reading.
        <View accessibilityLiveRegion="polite">
          {line && (
            <View style={[styles.line, { backgroundColor: c.sunk }]}>
              <Text style={{ flexShrink: 1, fontSize: 15, color: c.ink }}>{line}</Text>
              {!offline && <AppButton kind="quiet" label="Try again" onPress={() => void refresh()} />}
            </View>
          )}
        </View>
      }
      ListEmptyComponent={<Message title="No beds yet" text="Add a bed to plan what grows where and who waters it." button="Add a bed" onPress={onAdd} />}
      renderItem={({ item }) => (
        <View accessible style={[styles.row, { backgroundColor: c.surface, borderBottomColor: c.line }]}>
          <Text style={{ fontSize: 17, color: c.ink }}>{item.name}</Text>
          <Text style={{ fontSize: 15, color: c.muted }}>{item.waiting ? `${item.crop}. Waiting to send` : item.crop}</Text>
        </View>
      )}
    />
  );
}

function Message({ title, text, button, onPress }: { title: string; text: string; button?: string; onPress?: () => void }) {
  const c = useColours();
  return (
    <View style={[styles.message, { backgroundColor: c.page }]}>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '700', textAlign: 'center', color: c.ink }}>{title}</Text>
      <Text style={{ fontSize: 17, textAlign: 'center', color: c.muted }}>{text}</Text>
      {button && onPress && <AppButton label={button} onPress={onPress} />}
    </View>
  );
}

/** The shape of the real rows, standing still. One stop for a screen reader. */
function Skeleton() {
  const c = useColours();
  return (
    <View accessible accessibilityLabel="Loading beds" accessibilityState={{ busy: true }} style={{ flex: 1, backgroundColor: c.page }}>
      {[62, 48, 70, 55].map((width) => (
        <View key={width} style={[styles.row, { backgroundColor: c.surface, borderBottomColor: c.line }]}>
          <View style={{ height: 17, width: `${width}%`, borderRadius: 5, backgroundColor: c.sunk }} />
          <View style={{ height: 13, width: `${width - 20}%`, borderRadius: 4, backgroundColor: c.sunk }} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 16 },
  row: { minHeight: 68, justifyContent: 'center', gap: 4, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  message: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 32 },
});
