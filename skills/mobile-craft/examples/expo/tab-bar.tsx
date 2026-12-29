// tab-bar: the real system bar. Save as app/(tabs)/_layout.tsx, beside index.tsx, beds.tsx and log.tsx.
// Insets, labels, large text and the current iOS and Android looks come from the system.
import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  const jobsDue: number = 2; // yours: read it from your data
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="wb_sunny" />
        {jobsDue > 0 && <NativeTabs.Trigger.Badge>{String(jobsDue)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="beds">
        <NativeTabs.Trigger.Label>Beds</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'leaf', selected: 'leaf.fill' }} md="grass" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="log">
        <NativeTabs.Trigger.Label>Log</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
