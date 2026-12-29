// action-sheet: choices about something the person just asked for. The system sheet on iOS, a plain
// bottom sheet on Android, which has no part with this name.
import { useCallback, useState, type ReactNode } from 'react';
import { ActionSheetIOS, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton, useColours, useReduceMotion } from './shared';

export type Choice = { label: string; onPress: () => void; destructive?: boolean };
type Sheet = { title: string; message?: string; choices: Choice[] };

/** Put `sheet` at the end of the screen and call `show`. Three choices or fewer, plus Cancel. */
export function useActionSheet(): { show: (sheet: Sheet) => void; sheet: ReactNode } {
  const [open, setOpen] = useState<Sheet | null>(null);

  const show = useCallback((next: Sheet) => {
    if (Platform.OS !== 'ios') return setOpen(next);
    const red = next.choices.findIndex((choice) => choice.destructive);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: next.title,
        message: next.message,
        options: [...next.choices.map((choice) => choice.label), 'Cancel'],
        cancelButtonIndex: next.choices.length,
        destructiveButtonIndex: red < 0 ? undefined : red,
      },
      (index) => next.choices[index]?.onPress(),
    );
  }, []);

  return { show, sheet: <AndroidSheet open={open} close={() => setOpen(null)} /> };
}

function AndroidSheet({ open, close }: { open: Sheet | null; close: () => void }) {
  const c = useColours();
  const insets = useSafeAreaInsets();
  const still = useReduceMotion();
  return (
    <Modal
      visible={!!open}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={still ? 'fade' : 'slide'}
      onRequestClose={close /* system back */}>
      <Pressable style={styles.scrim} onPress={close} accessibilityRole="button" accessibilityLabel="Cancel" />
      <View
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: insets.bottom + 8 }]}>
        <ScrollView>
          <Text accessibilityRole="header" style={[styles.title, { color: c.ink }]}>{open?.title}</Text>
          {open?.message && <Text style={[styles.message, { color: c.muted }]}>{open.message}</Text>}
          {open?.choices.map((choice) => (
            <Pressable
              key={choice.label}
              accessibilityRole="button"
              android_ripple={{ color: c.line }}
              style={styles.choice}
              onPress={() => {
                close();
                choice.onPress();
              }}>
              <Text style={{ fontSize: 16, color: choice.destructive ? c.danger : c.ink }}>{choice.label}</Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" android_ripple={{ color: c.line }} style={styles.choice} onPress={close}>
            <Text style={{ fontSize: 16, color: c.muted }}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

/** Example. Every label names its result, so nobody has to answer Yes or No. */
export function ActionSheetExample() {
  const { show, sheet } = useActionSheet();
  return (
    <View style={{ padding: 16 }}>
      <AppButton
        label="Close without saving"
        kind="quiet"
        onPress={() =>
          show({
            title: 'Keep this harvest note?',
            choices: [
              { label: 'Delete note', destructive: true, onPress: () => console.log('deleted') },
              { label: 'Save as draft', onPress: () => console.log('saved') },
            ],
          })
        }
      />
      {sheet}
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8, 16, 14, 0.5)' },
  sheet: { marginTop: 'auto', alignSelf: 'center', width: '100%', maxWidth: 640, maxHeight: '80%',
    borderTopStartRadius: 28, borderTopEndRadius: 28, paddingTop: 20 },
  title: { fontSize: 18, fontWeight: '600', paddingHorizontal: 24, paddingBottom: 4 },
  message: { fontSize: 15, paddingHorizontal: 24, paddingBottom: 8 },
  choice: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12 },
});
