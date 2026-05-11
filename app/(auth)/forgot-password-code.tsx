import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OtpInput } from '@/components/feature/OtpInput';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

// TECHNICAL DEBT: the verification code is hardcoded for the demo.
// When the real backend lands, this whole flow becomes:
//   POST /auth/forgot-password { email }   → sends real code by email
//   POST /auth/verify-reset-code { email, code } → server validates
// The demo hint Text below must also be removed at that point.
const HARDCODED_OTP = '123456';
const OTP_LENGTH = 6;
const VERIFY_LATENCY_MS = 1000;
const RESEND_LATENCY_MS = 1000;
const RESEND_COUNTDOWN_SECONDS = 60;

export default function ForgotPasswordCodeScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('forgotPassword');
  const router = useRouter();

  const { email } = useLocalSearchParams<{ email?: string }>();
  const safeEmail = typeof email === 'string' && email.length > 0 ? email : '';

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(RESEND_COUNTDOWN_SECONDS);

  // Countdown ticks every second until 0, then stops. The interval is
  // cleaned up on every dependency change (including the natural one
  // when resendCountdown hits 0), so there is no leftover timer.
  useEffect(() => {
    if (resendCountdown <= 0) return undefined;
    const timer = setTimeout(() => {
      setResendCountdown((value) => value - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const handleBack = () => {
    router.back();
  };

  const handleOtpChange = (next: string) => {
    setOtp(next);
    if (otpError) setOtpError(undefined);
  };

  const handleVerify = async () => {
    if (isVerifying) return;
    setIsVerifying(true);
    await new Promise((resolve) => setTimeout(resolve, VERIFY_LATENCY_MS));

    if (otp !== HARDCODED_OTP) {
      setOtpError(t('errors.codeIncorrect'));
      setIsVerifying(false);
      return;
    }

    setIsVerifying(false);
    router.push({
      pathname: '/(auth)/forgot-password-reset',
      params: { email: safeEmail },
    });
  };

  const handleResend = async () => {
    if (isResending || resendCountdown > 0) return;
    setIsResending(true);
    await new Promise((resolve) => setTimeout(resolve, RESEND_LATENCY_MS));
    setOtp('');
    setOtpError(undefined);
    setResendCountdown(RESEND_COUNTDOWN_SECONDS);
    setIsResending(false);
  };

  const otpComplete = otp.length === OTP_LENGTH;
  const canResend = resendCountdown <= 0 && !isResending;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
          <View style={styles.iconButton} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('screen2.title')}</Text>
            <Text style={styles.subtitle}>{t('screen2.subtitle', { email: safeEmail })}</Text>
          </View>

          <Text style={styles.demoHint}>{t('screen2.demoHint')}</Text>

          <OtpInput value={otp} onChange={handleOtpChange} length={OTP_LENGTH} error={otpError} />

          <Pressable
            onPress={() => {
              void handleResend();
            }}
            disabled={!canResend}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canResend, busy: isResending }}
            style={({ pressed }) => [
              styles.resendButton,
              pressed && canResend && styles.btnPressed,
            ]}
          >
            {isResending ? (
              <ActivityIndicator color={theme.colors.text.brand} />
            ) : (
              <Text style={[styles.resendText, !canResend && styles.resendTextDisabled]}>
                {canResend
                  ? t('screen2.resendButton')
                  : t('screen2.resendCountdown', { seconds: resendCountdown })}
              </Text>
            )}
          </Pressable>

          <PrimaryButton
            label={t('screen2.verifyButton')}
            onPress={() => {
              void handleVerify();
            }}
            loading={isVerifying}
            disabled={!otpComplete || isVerifying}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    flex: { flex: 1 },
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
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[5],
    },
    titleSection: { gap: theme.spacing[2] },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      lineHeight: 22,
    },
    demoHint: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
      textAlign: 'center',
    },
    resendButton: {
      alignSelf: 'center',
      paddingVertical: theme.spacing[2],
      paddingHorizontal: theme.spacing[3],
    },
    resendText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    resendTextDisabled: {
      color: theme.colors.text.muted,
    },
    btnPressed: {
      opacity: 0.7,
    },
  });
}
