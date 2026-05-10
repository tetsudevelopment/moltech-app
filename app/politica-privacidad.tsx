import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PolicySection } from '@/components/feature/PolicySection';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

// Order matches the source-of-truth flow described in the i18n JSON.
// Adding a new section means adding both the key here and the matching
// `sections.<key>.title` + `sections.<key>.body` in the locale files.
const SECTION_KEYS = [
  'dataCollection',
  'dataUsage',
  'thirdParties',
  'security',
  'rights',
  'retention',
  'changes',
  'contact',
] as const;

export default function PoliticaPrivacidadScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('politicaPrivacidad');
  const router = useRouter();

  const handleBack = () => {
    // This screen lives at root in app/_layout.tsx's Stack, so router.back()
    // pops natively and works for both entry points (Register and Perfil).
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.back')}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color={theme.colors.icon.default} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('header.title')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.lastUpdated}>{t('lastUpdated')}</Text>
        </View>

        <Text style={styles.intro}>{t('intro')}</Text>

        {SECTION_KEYS.map((key) => (
          <PolicySection
            key={key}
            title={t(`sections.${key}.title` as const)}
            body={t(`sections.${key}.body` as const)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.default,
    },
    backButton: {
      width: 40,
      alignItems: 'center',
    },
    headerTitle: {
      flex: 1,
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    scroll: {
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[5],
    },
    titleBlock: {
      gap: theme.spacing[1],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    lastUpdated: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    intro: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      lineHeight: 22,
    },
  });
}
