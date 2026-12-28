// keyboard-form: the focused field and the main button stay above the keyboard, the return key goes to the
// next field, and a problem is shown at its field. For a long form use react-native-keyboard-controller,
// which needs a development build.
import { useEffect, useRef, useState, type Ref } from 'react';
import {
  AccessibilityInfo, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View,
  type TextInputInstance, type TextInputProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton, useColours } from './shared';

type Values = { name: string; email: string; plot: string };
type Errors = Partial<Record<keyof Values, string>>;

function find(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = 'Write your name.';
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = 'Write an email address, such as name@example.com.';
  if (!/^\d{1,3}$/.test(values.plot)) errors.plot = 'Write your plot number, 1 to 3 digits.';
  return errors;
}

type Props = {
  save: (values: Values) => Promise<void>;
  /** The height above this view, when it sits under a header. Expo Router: useHeaderHeight(). */
  headerHeight?: number;
};

export function KeyboardForm({ save, headerHeight = 0 }: Props) {
  const c = useColours();
  const insets = useSafeAreaInsets();
  const typing = useKeyboardOpen();
  const [values, setValues] = useState<Values>({ name: '', email: '', plot: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'busy' | 'failed' | 'saved'>('idle');
  const name = useRef<TextInputInstance>(null);
  const email = useRef<TextInputInstance>(null);
  const plot = useRef<TextInputInstance>(null);

  const change = (key: keyof Values) => (text: string) => {
    setValues((now) => ({ ...now, [key]: text }));
    if (errors[key]) setErrors((now) => ({ ...now, [key]: undefined }));
    if (state !== 'idle') setState('idle');
  };

  const submit = async () => {
    if (state === 'busy' || state === 'saved') return; // never sent twice
    const found = find(values);
    setErrors(found);
    const first = found.name ? name : found.email ? email : found.plot ? plot : null;
    if (first) {
      first.current?.focus();
      const text = found.name ?? found.email ?? found.plot;
      if (text) AccessibilityInfo.announceForAccessibility(text);
      return;
    }
    Keyboard.dismiss();
    setState('busy');
    try {
      await save(values);
      setState('saved');
    } catch {
      setState('failed'); // everything typed stays
    }
  };

  const message = state === 'saved' ? 'Saved.' : state === 'failed' ? 'Not saved. Your answers are still here.' : null;
  return (
    // Both platforms need a behavior. Expo apps on Android are edge to edge, so the window does not shrink.
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={headerHeight} style={{ flex: 1, backgroundColor: c.page }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        contentContainerStyle={styles.fields}>
        <Field ref={name} label="Name" value={values.name} onChangeText={change('name')} error={errors.name}
          autoComplete="name" autoCapitalize="words" enterKeyHint="next" submitBehavior="submit"
          onSubmitEditing={() => email.current?.focus()} />
        <Field ref={email} label="Email" value={values.email} onChangeText={change('email')} error={errors.email}
          autoComplete="email" inputMode="email" autoCapitalize="none" autoCorrect={false} enterKeyHint="next"
          submitBehavior="submit" onSubmitEditing={() => plot.current?.focus()} ltr />
        {/* The iPhone number pad has no return key. The button below stays in view for that. */}
        <Field ref={plot} label="Plot number" hint="It is on the sign at your gate." value={values.plot}
          onChangeText={change('plot')} error={errors.plot} inputMode="numeric" enterKeyHint="done"
          onSubmitEditing={() => void submit()} ltr />
      </ScrollView>
      <View style={[styles.bar, { borderTopColor: c.line, paddingBottom: 12 + (typing ? 0 : insets.bottom) }]}>
        {message && <Text accessibilityLiveRegion="polite" style={{ fontSize: 16, color: state === 'failed' ? c.danger : c.ink }}>{message}</Text>}
        <AppButton label={state === 'busy' ? 'Saving' : state === 'saved' ? 'Saved' : state === 'failed' ? 'Try again' : 'Save'} busy={state === 'busy'} disabled={state === 'saved'} onPress={() => void submit()} />
      </View>
    </KeyboardAvoidingView>
  );
}

type FieldProps = TextInputProps & { ref?: Ref<TextInputInstance>; label: string; hint?: string; error?: string; ltr?: boolean };

/** The label stays above the field. `ltr` is for addresses and numbers inside a right to left form. */
function Field({ ref, label, hint, error, ltr, ...input }: FieldProps) {
  const c = useColours();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 16, fontWeight: '600', color: c.ink }}>{label}</Text>
      {hint && <Text style={{ fontSize: 15, color: c.muted }}>{hint}</Text>}
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: error ? c.danger : c.muted },
          ltr && { writingDirection: 'ltr' }]}
        {...input}
      />
      {error && <Text style={{ fontSize: 15, color: c.danger }}>{error}</Text>}
    </View>
  );
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios'; // Android only has the "did" events
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

const styles = StyleSheet.create({
  fields: { padding: 16, gap: 20 },
  input: { minHeight: 52, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  bar: { paddingHorizontal: 16, paddingTop: 12, gap: 8, borderTopWidth: StyleSheet.hairlineWidth },
});
