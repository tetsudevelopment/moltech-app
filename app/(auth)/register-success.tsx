import { useRouter } from 'expo-router';
import { Bell, MailCheck, Shield } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

export default function RegisterSuccessScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('registerVerification');
  const router = useRouter();
  const [resentVisible, setResentVisible] = useState(false);

  const handleUnderstood = () => {
    router.push('/(auth)/verify-code');
  };

  const handleNotReceived = () => {
    setResentVisible(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        <View style={styles.headerSide}>
          <Pressable
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('header.notifications')}
          >
            <Bell size={24} color={theme.colors.icon.default} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.iconWrapper}>
            <View style={styles.iconBox}>
              <MailCheck size={48} color={theme.colors.bg.brand} strokeWidth={2} />
            </View>
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.title}>{t('success.title')}</Text>
            <Text style={styles.message}>{t('success.message')}</Text>
          </View>

          <Pressable
            onPress={handleUnderstood}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionButton,
              styles.primaryAction,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.primaryActionText}>{t('success.primaryAction')}</Text>
          </Pressable>

          <Pressable
            onPress={handleNotReceived}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionButton,
              styles.secondaryAction,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.secondaryActionText}>{t('success.secondaryAction')}</Text>
          </Pressable>

          <View style={styles.securityRow}>
            <Shield size={14} color={theme.colors.text.secondary} />
            <Text style={styles.securityText}>{t('success.footer')}</Text>
          </View>
        </View>

        <Text style={styles.bottomFooter}>{t('footer')}</Text>
      </ScrollView>

      <Modal
        visible={resentVisible}
        onClose={() => setResentVisible(false)}
        title={t('resentModal.title')}
        message={t('resentModal.message')}
        primaryAction={{
          label: t('resentModal.ok'),
          onPress: () => setResentVisible(false),
        }}
      />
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
    headerSide: { width: 40, alignItems: 'flex-end' },
    logoBox: { flex: 1, alignItems: 'center' },
    scroll: {
      flexGrow: 1,
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[3],
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[5],
      gap: theme.spacing[4],
      alignItems: 'stretch',
    },
    iconWrapper: {
      alignItems: 'center',
      paddingTop: theme.spacing[2],
    },
    iconBox: {
      width: 96,
      height: 96,
      borderRadius: theme.radii.lg,
      backgroundColor: theme.colors.status.successTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textBlock: {
      gap: theme.spacing[2],
      alignItems: 'center',
      paddingHorizontal: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    message: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    actionButton: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
    },
    primaryAction: {
      backgroundColor: theme.colors.bg.brand,
    },
    primaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    secondaryAction: {
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    secondaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    btnPressed: { opacity: 0.85 },
    securityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[1],
      paddingTop: theme.spacing[2],
    },
    securityText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    bottomFooter: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      paddingTop: theme.spacing[3],
    },
  });
}
