import { forwardRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { formatExpiry } from '@/utils/card-validation';

import type { Theme } from '@/theme';
import type { TextInputProps } from 'react-native';

interface ExpiryFieldProps extends Omit<
  TextInputProps,
  'style' | 'value' | 'onChangeText' | 'maxLength'
> {
  label?: string | undefined;
  error?: string | undefined;
  value: string;
  onChangeText: (value: string) => void;
  theme?: Theme;
}

const MAX_INPUT_LENGTH = 5;

export const ExpiryField = forwardRef<TextInput, ExpiryFieldProps>(function ExpiryField(
  { label, error, value, onChangeText, theme: themeOverride, ...rest },
  ref,
) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme, error !== undefined);

  const handleChangeText = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    onChangeText(formatExpiry(digits));
  };

  return (
    <View style={styles.container}>
      {label !== undefined ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        style={styles.input}
        value={value}
        onChangeText={handleChangeText}
        keyboardType="number-pad"
        maxLength={MAX_INPUT_LENGTH}
        placeholderTextColor={theme.colors.text.secondary}
        {...rest}
      />
      {error !== undefined ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
});

function createStyles(theme: Theme, hasError: boolean) {
  return StyleSheet.create({
    container: { gap: theme.spacing[1] },
    label: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[1],
    },
    input: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      borderWidth: 1,
      borderColor: hasError ? theme.colors.status.error : theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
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
