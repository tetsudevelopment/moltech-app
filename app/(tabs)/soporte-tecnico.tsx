import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, MessageCircle } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FaqItem } from '@/components/feature/FaqItem';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { MOLTECH_WHATSAPP_NUMBER } from '@/constants/business/support';
import { FAQS } from '@/data/faqs';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { useCurrentUser } from '@/queries/auth.queries';
import { openWhatsApp } from '@/utils/whatsapp';

import type { Theme } from '@/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function SoporteTecnicoScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('soporteTecnico');
  const router = useRouter();
  const user = useCurrentUser();

  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  // Re-enable Android layout animations on mount in case some other screen
  // toggled them off. The module-level call above only runs once per JS bundle.
  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  const handleBack = useCallback(() => {
    router.push('/(tabs)/perfil');
  }, [router]);

  useAndroidBackHandler(handleBack);

  const handleToggleFaq = (faqId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenFaqId((prev) => (prev === faqId ? null : faqId));
  };

  const handleWhatsAppPress = () => {
    const message =
      user && user.nombres && user.apellidos && user.email
        ? t('whatsappMessageTemplate', {
            name: `${user.nombres} ${user.apellidos}`,
            email: user.email,
          })
        : t('whatsappFallbackMessage');
    void openWhatsApp(MOLTECH_WHATSAPP_NUMBER, message);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.back')}
          style={styles.iconButton}
        >
          <ArrowLeft size={24} color={theme.colors.icon.default} />
        </Pressable>
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        <Pressable
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.notifications')}
          style={styles.iconButton}
        >
          <Bell size={24} color={theme.colors.icon.default} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.subtitle}>{t('subtitle')}</Text>
        </View>

        <View style={styles.faqSection}>
          <Text style={styles.sectionLabel}>{t('faqSectionTitle')}</Text>
          <View style={styles.faqList}>
            {FAQS.map((faq) => (
              <FaqItem
                key={faq.id}
                question={t(faq.questionKey)}
                answer={t(faq.answerKey)}
                isOpen={openFaqId === faq.id}
                onPress={() => handleToggleFaq(faq.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>{t('needMoreHelpTitle')}</Text>
          <Text style={styles.helpDescription}>{t('needMoreHelpDescription')}</Text>
          <Pressable
            onPress={handleWhatsAppPress}
            accessibilityRole="button"
            accessibilityLabel={t('whatsappButton')}
            style={({ pressed }) => [
              styles.whatsappButton,
              pressed && styles.whatsappButtonPressed,
            ]}
          >
            <MessageCircle
              size={20}
              color={theme.colors.text.inverse}
              fill={theme.colors.text.inverse}
            />
            <Text style={styles.whatsappButtonText}>{t('whatsappButton')}</Text>
          </Pressable>
        </View>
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
    },
    iconButton: { width: 40, alignItems: 'center' },
    logoBox: { flex: 1, alignItems: 'center' },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[5],
    },
    titleSection: { gap: theme.spacing[1] },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    faqSection: { gap: theme.spacing[3] },
    sectionLabel: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
      letterSpacing: 0.5,
    },
    faqList: { gap: theme.spacing[2] },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border.default,
    },
    helpCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    helpTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    helpDescription: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    whatsappButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      backgroundColor: theme.colors.social.whatsapp.bg,
      paddingVertical: theme.spacing[4],
      paddingHorizontal: theme.spacing[6],
      borderRadius: theme.radii.lg,
      minHeight: 56,
    },
    whatsappButtonPressed: { opacity: 0.85 },
    whatsappButtonText: {
      ...theme.typographyVariants.bodyLgSemibold,
      color: theme.colors.text.inverse,
    },
  });
}
