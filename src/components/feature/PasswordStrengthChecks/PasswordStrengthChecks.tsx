import { Check, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { PASSWORD_RULES, type PasswordRuleId } from '@/validators/auth.schema';

import type { Theme } from '@/theme';

interface PasswordStrengthChecksProps {
  password: string;
}

const LABEL_KEY = {
  minLength: 'checks.minLength',
  uppercase: 'checks.uppercase',
  number: 'checks.number',
} as const satisfies Record<PasswordRuleId, string>;

export function PasswordStrengthChecks({ password }: PasswordStrengthChecksProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('cambiarContrasena');

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(password);
        return (
          <View key={rule.id} style={styles.row}>
            {passed ? (
              <Check size={16} color={theme.colors.icon.success} strokeWidth={3} />
            ) : (
              <X size={16} color={theme.colors.icon.muted} strokeWidth={2} />
            )}
            <Text style={[styles.text, passed ? styles.textPassed : styles.textPending]}>
              {t(LABEL_KEY[rule.id])}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[1],
      paddingHorizontal: theme.spacing[1],
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    text: {
      ...theme.typography.body.sm,
    },
    textPassed: {
      color: theme.colors.text.success,
    },
    textPending: {
      color: theme.colors.text.muted,
    },
  });
}
