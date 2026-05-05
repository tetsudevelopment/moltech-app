import { Camera, CreditCard } from 'lucide-react-native';
import { forwardRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { formatCardNumber } from '@/utils/card-validation';

import type { Theme } from '@/theme';
import type { TextInputProps } from 'react-native';

interface CreditCardFieldProps extends Omit<
  TextInputProps,
  'style' | 'value' | 'onChangeText' | 'maxLength'
> {
  label?: string | undefined;
  error?: string | undefined;
  value: string;
  onChangeText: (value: string) => void;
  onScanPress?: () => void;
  theme?: Theme;
}

const MAX_DIGITS = 19;

export const CreditCardField = forwardRef<TextInput, CreditCardFieldProps>(function CreditCardField(
  { label, error, value, onChangeText, onScanPress, theme: themeOverride, ...rest },
  ref,
) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme, error !== undefined);

  const handleChangeText = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, MAX_DIGITS);
    onChangeText(formatCardNumber(digits));
  };

  return (
    <View style={styles.container}>
      {label !== undefined ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        <View style={styles.inputWrapper}>
          <TextInput
            ref={ref}
            style={styles.input}
            value={value}
            onChangeText={handleChangeText}
            keyboardType="number-pad"
            placeholderTextColor={theme.colors.text.secondary}
            {...rest}
          />
          <CreditCard size={20} color={theme.colors.icon.default} />
        </View>
        {onScanPress !== undefined ? (
          <Pressable
            onPress={onScanPress}
            accessibilityRole="button"
            accessibilityLabel="Escanear tarjeta"
            style={({ pressed }) => [styles.scanButton, pressed && styles.scanButtonPressed]}
          >
            <Camera size={20} color={theme.colors.text.inverse} />
          </Pressable>
        ) : null}
      </View>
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
    row: {
      flexDirection: 'row',
      gap: theme.spacing[2],
    },
    inputWrapper: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[3],
      borderWidth: 1,
      borderColor: hasError ? theme.colors.status.error : theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
    },
    input: {
      flex: 1,
      paddingVertical: theme.spacing[3],
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    scanButton: {
      width: 48,
      backgroundColor: theme.colors.bg.brand,
      borderRadius: theme.radii.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scanButtonPressed: { opacity: 0.85 },
    errorText: {
      ...theme.typography.body.sm,
      color: theme.colors.status.error,
      marginTop: theme.spacing[1],
    },
  });
}
