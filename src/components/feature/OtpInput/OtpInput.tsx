import { useEffect, useRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { NativeSyntheticEvent, TextInputKeyPressEventData } from 'react-native';

interface OtpInputProps {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  autoFocus?: boolean;
  error?: string | undefined;
  /**
   * Translated accessibility label per box. Receives `(position, total)`
   * 1-indexed so the caller can format e.g. "Digit 1 of 6".
   */
  getAccessibilityLabel?: (position: number, total: number) => string;
  /** Translated accessibility hint applied to every box. */
  accessibilityHint?: string;
  /**
   * Fires when the user fills the last box (paste or single-char type).
   * Called once per completion transition, but ALSO re-fires if the
   * user clears and refills — the caller must guard against duplicate
   * actions (e.g. `if (mutation.isPending) return`).
   */
  onComplete?: (code: string) => void;
}

/**
 * 6-digit (configurable) OTP input rendered as separate single-char
 * boxes. Auto-advances focus on typing, jumps back on backspace, and
 * accepts multi-char paste in the first box (e.g. "123456" pasted at
 * position 0 fills all boxes and lands focus on the last one).
 *
 * Paste handling normalizes input via `/\D/g` so spaces, dashes, and
 * invisible characters in the clipboard are stripped before filling.
 *
 * The component is controlled: the parent owns `value` and gets
 * notified through `onChange`. Boxes are derived from `value` on every
 * render — no internal duplicate state.
 *
 * Accessibility strings are caller-owned (i18n-agnostic). Pass
 * `getAccessibilityLabel` / `accessibilityHint` from the screen using
 * its own i18n namespace.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  autoFocus = true,
  error,
  getAccessibilityLabel,
  accessibilityHint,
  onComplete,
}: OtpInputProps) {
  const theme = useTheme();
  const styles = createStyles(theme, Boolean(error));

  const inputsRef = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (autoFocus) {
      inputsRef.current[0]?.focus();
    }
  }, [autoFocus]);

  const focusBox = (index: number): void => {
    if (index < 0 || index >= length) return;
    inputsRef.current[index]?.focus();
  };

  const handleChangeText = (index: number, raw: string): void => {
    // Keep only digits, then handle two cases:
    //   - single char: replace just this box.
    //   - multiple chars (paste): spread starting at this box.
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 0) {
      // Clearing the current box explicitly (user selected + deleted).
      const next = value.substring(0, index) + value.substring(index + 1);
      onChange(next);
      return;
    }
    if (digits.length === 1) {
      const padded = value.padEnd(index, ' ');
      const next = (padded.substring(0, index) + digits + padded.substring(index + 1)).slice(
        0,
        length,
      );
      const cleaned = next.replace(/ /g, '');
      onChange(cleaned);
      if (index < length - 1) {
        focusBox(index + 1);
      }
      if (cleaned.length === length && onComplete) {
        onComplete(cleaned);
      }
      return;
    }
    // Paste path.
    const filled = (value.substring(0, index) + digits).slice(0, length);
    onChange(filled);
    const nextFocus = Math.min(index + digits.length, length - 1);
    focusBox(nextFocus);
    if (filled.length === length && onComplete) {
      onComplete(filled);
    }
  };

  const handleKeyPress = (
    index: number,
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ): void => {
    if (event.nativeEvent.key !== 'Backspace') return;
    const boxIsEmpty = !value[index];
    if (boxIsEmpty && index > 0) {
      const cleared = value.substring(0, index - 1) + value.substring(index);
      onChange(cleared);
      focusBox(index - 1);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {Array.from({ length }).map((_, index) => (
          <TextInput
            key={index}
            ref={(node) => {
              inputsRef.current[index] = node;
            }}
            value={value[index] ?? ''}
            onChangeText={(text) => handleChangeText(index, text)}
            onKeyPress={(event) => handleKeyPress(index, event)}
            keyboardType="number-pad"
            inputMode="numeric"
            // maxLength = total OTP length (not 1). On Android,
            // maxLength={1} truncates pasted text BEFORE onChangeText
            // fires, killing the paste path entirely. Allowing up to
            // `length` lets the full pasted string reach
            // handleChangeText, which then distributes the digits
            // across the boxes. The visible character per box stays
            // at one because `value={value[index] ?? ''}` is
            // controlled and slices to a single char on re-render.
            maxLength={length}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            importantForAutofill="yes"
            {...(getAccessibilityLabel
              ? { accessibilityLabel: getAccessibilityLabel(index + 1, length) }
              : {})}
            {...(accessibilityHint ? { accessibilityHint } : {})}
            style={styles.box}
            placeholderTextColor={theme.colors.text.muted}
          />
        ))}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

function createStyles(theme: Theme, hasError: boolean) {
  return StyleSheet.create({
    wrapper: {
      gap: theme.spacing[2],
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: theme.spacing[2],
    },
    box: {
      flex: 1,
      aspectRatio: 1,
      maxWidth: 56,
      borderWidth: 1,
      borderColor: hasError ? theme.colors.border.error : theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      textAlign: 'center',
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    errorText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
    },
  });
}
