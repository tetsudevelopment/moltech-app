import { useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyCodeScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('registerVerification');
  const router = useRouter();

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [verifiedVisible, setVerifiedVisible] = useState(false);
  const inputsRef = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, value: string) => {
    const sanitized = value.replace(/[^0-9]/g, '').slice(0, 1);

    const newDigits = [...digits];
    newDigits[index] = sanitized;
    setDigits(newDigits);

    if (sanitized.length === 1 && index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && digits[index] === '' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const isComplete = digits.every((d) => d.length === 1);

  const handleVerify = () => {
    if (!isComplete) return;
    // Mock: any 6-digit combination is accepted.
    setVerifiedVisible(true);
  };

  const handleVerifiedConfirm = () => {
    setVerifiedVisible(false);
    router.replace('/(auth)/login');
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    // Placeholder: only restart the cooldown.
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('verifyCode.back')}
          style={styles.headerSide}
        >
          <ArrowLeft size={24} color={theme.colors.icon.default} />
        </Pressable>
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

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('verifyCode.title')}</Text>
          <Text style={styles.subtitle}>{t('verifyCode.subtitle')}</Text>
        </View>

        <View style={styles.otpRow}>
          {digits.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputsRef.current[index] = ref;
              }}
              style={[styles.otpCell, digit !== '' && styles.otpCellFilled]}
              value={digit}
              onChangeText={(value) => handleDigitChange(index, value)}
              onKeyPress={(event) => handleKeyPress(index, event.nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              textContentType="oneTimeCode"
              accessibilityLabel={`Dígito ${index + 1}`}
            />
          ))}
        </View>

        <View style={styles.resendBlock}>
          <Text style={styles.resendQuestion}>{t('verifyCode.noCode')}</Text>
          <Pressable
            onPress={handleResend}
            disabled={cooldown > 0}
            accessibilityRole="button"
            accessibilityState={{ disabled: cooldown > 0 }}
          >
            <Text style={[styles.resendLink, cooldown > 0 && styles.resendLinkDisabled]}>
              {cooldown > 0
                ? t('verifyCode.resendCooldown', { seconds: cooldown })
                : t('verifyCode.resend')}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={handleVerify}
          disabled={!isComplete}
          accessibilityRole="button"
          accessibilityState={{ disabled: !isComplete }}
          style={({ pressed }) => [
            styles.actionButton,
            isComplete ? styles.primaryAction : styles.primaryActionDisabled,
            pressed && isComplete && styles.btnPressed,
          ]}
        >
          <Text style={styles.primaryActionText}>{t('verifyCode.verify')}</Text>
        </Pressable>

        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionButton,
            styles.secondaryAction,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.secondaryActionText}>{t('verifyCode.back')}</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={verifiedVisible}
        onClose={handleVerifiedConfirm}
        title={t('verifiedModal.title')}
        message={t('verifiedModal.message')}
        primaryAction={{
          label: t('verifiedModal.ok'),
          onPress: handleVerifiedConfirm,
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
    headerSide: {
      width: 40,
      alignItems: 'center',
    },
    logoBox: { flex: 1, alignItems: 'center' },
    scroll: {
      flexGrow: 1,
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[5],
    },
    titleSection: {
      gap: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      lineHeight: 22,
    },
    otpRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: theme.spacing[2],
    },
    otpCell: {
      flex: 1,
      aspectRatio: 1,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
      padding: 0,
    },
    otpCellFilled: {
      borderColor: theme.colors.bg.brand,
      borderWidth: 2,
    },
    resendBlock: {
      alignItems: 'center',
      gap: theme.spacing[1],
    },
    resendQuestion: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    resendLink: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    resendLinkDisabled: {
      color: theme.colors.text.secondary,
    },
    actionButton: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
    },
    primaryAction: {
      backgroundColor: theme.colors.bg.brand,
    },
    primaryActionDisabled: {
      backgroundColor: theme.colors.border.default,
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
  });
}
