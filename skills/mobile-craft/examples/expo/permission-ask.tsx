// permission-ask: the system question comes from a switch the person turned on, so the reason is clear.
// After "no" the screen says what happens and where to change it, and nothing else breaks.
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Platform, StyleSheet, Switch, Text, View } from 'react-native';

import { AppButton, useColours } from './shared';

const CHANNEL = 'watering';

async function plan() {
  await Notifications.cancelAllScheduledNotificationsAsync(); // only right while this is your one reminder
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Your turn to water', body: 'Beds 2 and 4 are due this morning.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 8, minute: 0, channelId: CHANNEL },
  });
}

export function ReminderSwitch() {
  const c = useColours();
  const [on, setOn] = useState(false);
  const [refused, setRefused] = useState(false);

  // People come back from Settings, so look again each time the app returns.
  const look = useCallback(async () => {
    const { granted } = await Notifications.getPermissionsAsync();
    const planned = granted ? await Notifications.getAllScheduledNotificationsAsync() : [];
    setOn(planned.length > 0);
    if (granted) setRefused(false);
  }, []);
  useEffect(() => {
    void look();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void look();
    });
    return () => sub.remove();
  }, [look]);

  const change = async (wanted: boolean) => {
    if (!wanted) {
      setOn(false);
      return Notifications.cancelAllScheduledNotificationsAsync();
    }
    if (Platform.OS === 'android') {
      // Android shows no question until a channel exists.
      await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Watering turns', importance: Notifications.AndroidImportance.DEFAULT });
    }
    // Asks once. When the system will not ask again, this returns the old answer without a question.
    const { granted } = await Notifications.requestPermissionsAsync();
    setRefused(!granted);
    setOn(granted);
    if (granted) await plan();
    else AccessibilityInfo.announceForAccessibility('Reminders are off. The way to turn them on is below the switch.');
  };

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 17, color: c.ink }}>Remind me when it is my turn</Text>
          <Text style={{ fontSize: 15, color: c.muted }}>One message at 08:00, only on your days.</Text>
        </View>
        <Switch accessibilityLabel="Remind me when it is my turn" value={on} onValueChange={(value) => void change(value)} />
      </View>
      {refused && (
        <View style={[styles.note, { backgroundColor: c.sunk }]}>
          <Text style={{ fontSize: 16, color: c.ink }}>
            Notifications are off for this app. Your turns are still in the Today list.
          </Text>
          <AppButton kind="quiet" label="Open Settings" onPress={() => void Linking.openSettings()} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 },
  note: { borderRadius: 14, padding: 16, gap: 8, alignItems: 'flex-start' },
});
