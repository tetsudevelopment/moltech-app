import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

const STEP_KEYS = [
  'howItWorks.steps.1',
  'howItWorks.steps.2',
  'howItWorks.steps.3',
  'howItWorks.steps.4',
] as const;

const STEP_NUMBER_SIZE = 28;

export function HowItWorksSection() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('home');

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{t('howItWorks.title')}</Text>
      <View style={styles.stepsList}>
        {STEP_KEYS.map((key, idx) => (
          <View key={key} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{idx + 1}</Text>
            </View>
            <Text style={styles.stepText}>{t(key)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    sectionTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[1],
    },
    stepsList: {
      gap: theme.spacing[3],
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
    },
    stepNumber: {
      width: STEP_NUMBER_SIZE,
      height: STEP_NUMBER_SIZE,
      borderRadius: STEP_NUMBER_SIZE / 2,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepNumberText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    stepText: {
      flex: 1,
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      paddingTop: 4,
    },
  });
}
