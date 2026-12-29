// one-time-code: one real field, so the code from a message can be filled in and pasted. It checks by
// itself when complete, and the button stays for people who come back to correct a digit.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';

import { AppButton, useColours } from './shared';

const LENGTH = 6;
const WAIT = 30;

type Props = {
  /** Where it went, partly hidden, such as "the number ending 42". */
  sentTo: string;
  /** Your server decides. Resolve false for a wrong code and throw when it cannot be checked. */
  check: (code: string) => Promise<boolean>;
  resend: () => Promise<void>;
  /** Back to the number, for people who mistyped it. */
  onChangeNumber: () => void;
  onDone: () => void;
};

export function OneTimeCode({ sentTo, check, resend, onChangeNumber, onDone }: Props) {
  const c = useColours();
  const field = useRef<TextInputInstance>(null);
  const tried = useRef('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [until, setUntil] = useState(() => Date.now() + WAIT * 1000);
  const [left, setLeft] = useState(WAIT);

  useEffect(() => {
    // Counted from the clock, because timers stop while people read the message in another app
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000))), 500);
    return () => clearInterval(timer);
  }, [until]);

  const fail = (text: string) => {
    setError(text);
    AccessibilityInfo.announceForAccessibility(text);
    field.current?.focus();
  };

  const send = async (value: string) => {
    if (busy) return;
    if (value.length < LENGTH) return fail(`The code has ${LENGTH} digits.`);
    tried.current = value;
    setBusy(true);
    setError(null);
    try {
      if (await check(value)) onDone();
      else fail('That code does not match. Check it, or ask for a new one.');
    } catch {
      fail('We could not check the code. Your connection may be off. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, LENGTH);
    setCode(digits);
    if (error) setError(null);
    if (digits.length === LENGTH && digits !== tried.current) void send(digits);
  };

  return (
    <View style={styles.page}>
      <Text accessibilityRole="header" style={[styles.title, { color: c.ink }]}>Enter the code</Text>
      <Text style={[styles.text, { color: c.muted }]}>We sent {LENGTH} digits to {sentTo}.</Text>
      <TextInput
        ref={field}
        autoFocus
        value={code}
        onChangeText={change}
        onSubmitEditing={() => void send(code)}
        accessibilityLabel={`Code, ${LENGTH} digits`}
        accessibilityHint={error ?? undefined}
        autoComplete="one-time-code" // React Native turns this into the right hint for each platform
        inputMode="numeric"
        enterKeyHint="done"
        // No maxLength: it would cut a pasted "123 456" before the space is removed
        style={[styles.field, { color: c.ink, backgroundColor: c.surface, borderColor: error ? c.danger : c.muted }]}
      />
      {error && <Text style={[styles.text, { color: c.danger }]}>{error}</Text>}
      <AppButton label={busy ? 'Checking' : 'Continue'} busy={busy} onPress={() => void send(code)} />
      <AppButton
        kind="quiet"
        label={left > 0 ? `Send a new code in ${left} s` : 'Send a new code'}
        disabled={left > 0}
        onPress={() => {
          setLeft(WAIT);
          setUntil(Date.now() + WAIT * 1000);
          tried.current = '';
          resend().catch(() => {
            setUntil(0);
            fail('We could not send a new code. Try again.');
          });
        }}
      />
      <AppButton kind="quiet" label="Use another number" onPress={onChangeNumber} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 16 },
  title: { fontSize: 28, fontWeight: '700' },
  text: { fontSize: 17 },
  // Digits run left to right in every language, Hebrew and Arabic too.
  field: { minHeight: 64, borderWidth: 1.5, borderRadius: 14, fontSize: 28, letterSpacing: 8, textAlign: 'center',
    writingDirection: 'ltr', fontVariant: ['tabular-nums'], paddingHorizontal: 12 },
});
