// shake-to-undo: an extra way to reach Undo, never the only one. Text fields on iPhone already have the
// system version, so do not add this to a screen where people type.
import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';

import { AppButton, useColours } from './shared';

const HARD = 1.9; // in g. A judgement, try it on real phones
const SWINGS = 3; // so that one bump on a bus does nothing
const WITHIN = 900;

export function useShake(active: boolean, onShake: () => void) {
  const call = useRef(onShake);
  useEffect(() => {
    call.current = onShake;
  }, [onShake]);
  useEffect(() => {
    if (!active) return; // the sensor runs only while there is something to undo
    let live = true;
    let sub: { remove: () => void } | undefined;
    let hits: number[] = [];
    let last = 0;
    const listen = ({ x, y, z }: { x: number; y: number; z: number }) => {
      const now = Date.now();
      if (Math.hypot(x, y, z) < HARD || now - last < 100) return;
      last = now;
      hits = [...hits.filter((time) => now - time < WITHIN), now];
      if (hits.length < SWINGS) return;
      hits = [];
      call.current();
    };
    // Simulators and browsers may have no sensor, and listening there is an error.
    Accelerometer.isAvailableAsync().then((there) => {
      if (!there || !live) return;
      Accelerometer.setUpdateInterval(60);
      sub = Accelerometer.addListener(listen);
    }).catch(() => {});
    return () => {
      live = false;
      sub?.remove();
    };
  }, [active]);
}

export function ShakeExample() {
  const c = useColours();
  const [allowed, setAllowed] = useState(true); // save it with the other settings
  const [beds, setBeds] = useState(['Beans', 'Peas', 'Kale']);
  const [before, setBefore] = useState<string[] | null>(null);
  const asking = useRef(false);

  const undo = () => {
    if (before) setBeds(before);
    setBefore(null);
  };
  useShake(allowed && before !== null, () => {
    if (asking.current) return;
    asking.current = true;
    const done = () => { asking.current = false; };
    // Asks first, because a shake is easily an accident. The title says what will come back.
    Alert.alert('Undo Clear Beds', undefined, [
      { text: 'Cancel', style: 'cancel', onPress: done },
      { text: 'Undo', onPress: () => { done(); undo(); } },
    ], { cancelable: true, onDismiss: done });
  });

  return (
    <View style={{ flex: 1, padding: 16, gap: 16, backgroundColor: c.page }}>
      <Text style={{ fontSize: 17, color: c.ink }}>{beds.length ? beds.join(', ') : 'No beds'}</Text>
      <AppButton label="Clear beds" kind="danger" disabled={!beds.length} onPress={() => { setBefore(beds); setBeds([]); }} />
      {/* The visible way, always there while there is something to undo */}
      <AppButton label="Undo" kind="quiet" disabled={!before} onPress={undo} />
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
        <Text style={{ flex: 1, fontSize: 17, color: c.ink }}>Shake to undo</Text>
        <Switch accessibilityLabel="Shake to undo" value={allowed} onValueChange={setAllowed} />
      </View>
    </View>
  );
}
