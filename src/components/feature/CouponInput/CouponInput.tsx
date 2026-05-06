import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface CouponInputProps {
  onApply: (code: string) => void;
}

export function CouponInput({ onApply }: CouponInputProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('configurarAlquiler');
  const [code, setCode] = useState('');

  const handleApply = () => {
    onApply(code.trim());
  };

  return (
    <View style={styles.row}>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={setCode}
        placeholder={t('coupon.placeholder')}
        placeholderTextColor={theme.colors.text.secondary}
        autoCapitalize="characters"
      />
      <Pressable
        onPress={handleApply}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>{t('coupon.apply')}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: theme.spacing[2],
    },
    input: {
      flex: 1,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    button: {
      backgroundColor: theme.palette.secondary[1000],
      paddingHorizontal: theme.spacing[4],
      borderRadius: theme.radii.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPressed: {
      opacity: 0.85,
    },
    buttonText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
  });
}
