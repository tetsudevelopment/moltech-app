import { forwardRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { TextInputProps } from 'react-native';

interface PhoneFieldProps extends Omit<TextInputProps, 'style' | 'keyboardType' | 'maxLength'> {
  label?: string | undefined;
  error?: string | undefined;
  theme?: Theme | undefined;
}

const COLOMBIA_PREFIX = '+57';
const MAX_PHONE_DIGITS = 10;

export const PhoneField = forwardRef<TextInput, PhoneFieldProps>(function PhoneField(
  { label, error, theme: themeOverride, ...inputProps },
  ref,
) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme, error !== undefined);

  return (
    <View style={styles.container}>
      {label !== undefined ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputContainer}>
        <View style={styles.prefixContainer}>
          <Text style={styles.prefixText}>{COLOMBIA_PREFIX}</Text>
        </View>
        <TextInput
          ref={ref}
          style={styles.input}
          keyboardType="number-pad"
          maxLength={MAX_PHONE_DIGITS}
          placeholderTextColor={theme.colors.text.secondary}
          {...inputProps}
        />
      </View>
      {error !== undefined ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
});

function createStyles(theme: Theme, hasError: boolean) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[1],
    },
    label: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[1],
    },
    inputContainer: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: hasError ? theme.colors.status.error : theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      overflow: 'hidden',
    },
    prefixContainer: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      justifyContent: 'center',
      borderRightWidth: 1,
      borderRightColor: theme.colors.border.default,
      backgroundColor: theme.colors.bg.canvas,
    },
    prefixText: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    input: {
      flex: 1,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    errorText: {
      ...theme.typography.body.sm,
      color: theme.colors.status.error,
      marginTop: theme.spacing[1],
    },
  });
}
