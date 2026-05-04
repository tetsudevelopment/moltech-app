import { forwardRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';
import type { TextInputProps } from 'react-native';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string | undefined;
  error?: string | undefined;
  leftIcon?: ReactNode | undefined;
  rightIcon?: ReactNode | undefined;
  // Optional theme override. When provided, the component renders with
  // this theme instead of the one returned by useTheme(). Used by
  // screens that pin themselves to a specific mode (e.g. Login is
  // forced to lightTheme regardless of system preference).
  theme?: Theme | undefined;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, error, leftIcon, rightIcon, theme: themeOverride, ...inputProps },
  ref,
) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme);
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputRow, hasError && styles.inputRowError]}>
        {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={theme.colors.text.muted}
          {...inputProps}
        />
        {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
      </View>
      {hasError ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
});

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[2],
    },
    label: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      borderRadius: theme.radii.lg,
      paddingHorizontal: theme.spacing[4],
      backgroundColor: theme.colors.bg.surface,
      minHeight: 52,
      gap: theme.spacing[2],
    },
    inputRowError: {
      borderColor: theme.colors.border.error,
    },
    input: {
      flex: 1,
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      paddingVertical: theme.spacing[3],
    },
    icon: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    errorText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
    },
  });
}
