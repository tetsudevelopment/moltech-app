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

import { ApiError } from '@/api/error';
import { OtpInput } from '@/components/feature/OtpInput';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { useResendCountdown } from '@/hooks/useResendCountdown';
import { useForgotPassword } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

const OTP_LENGTH = 6;
const RESEND_COUNTDOWN_SECONDS = 60;
const FEEDBACK_AUTO_CLEAR_MS = 3000;

interface ResendFeedback {
  type: 'success' | 'error';
  message: string;
}

export default function ForgotPasswordCodeScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('forgotPassword');
  const router = useRouter();

  const { email, error: incomingError } = useLocalSearchParams<{
    email?: string;
    error?: string;
  }>();
  const safeEmail = typeof email === 'string' && email.length > 0 ? email : '';

  const [otp, setOtp] = useState('');
  // Pre-populated when the reset screen bounced us back because the
  // backend rejected the code as TOKEN_INVALID. The user can dismiss
  // this banner by clearing/refilling the OTP or by hitting Resend.
  const [codeInvalidBanner, setCodeInvalidBanner] = useState(
    typeof incomingError === 'string' && incomingError === 'code_invalid',
  );
  const [resendFeedback, setResendFeedback] = useState<ResendFeedback | null>(null);

  const resendMutation = useForgotPassword();
  const countdown = useResendCountdown(RESEND_COUNTDOWN_SECONDS);

  // Email guard: missing param means stale nav state. Bounce to the
  // first screen of the flow so the user re-enters their email.
  useEffect(() => {
    if (!safeEmail) {
      router.replace('/(auth)/forgot-password');
    }
  }, [safeEmail, router]);

  // Mirror the backend's 60s per-email cooldown — the back just sent
  // a code when the previous screen submitted, so the resend button
  // must wait before the back's 200-null silent path stops.
  useEffect(() => {
    if (!safeEmail) return;
    countdown.start();
    // countdown.start is stable via useCallback inside the hook.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeEmail]);

  useEffect(() => {
    if (!resendFeedback) return undefined;
    const timer = setTimeout(() => setResendFeedback(null), FEEDBACK_AUTO_CLEAR_MS);
    return () => clearTimeout(timer);
  }, [resendFeedback]);

  if (!safeEmail) return null;

  const handleBack = () => {
    router.back();
  };

  const navigateToReset = (code: string) => {
    router.push({
      pathname: '/(auth)/forgot-password-reset',
      params: { email: safeEmail, code },
    });
  };

  const handleOtpChange = (next: string) => {
    setOtp(next);
    if (codeInvalidBanner) setCodeInvalidBanner(false);
  };

  const handleVerifyPress = () => {
    if (otp.length !== OTP_LENGTH) return;
    navigateToReset(otp);
  };

  const handleResend = () => {
    if (countdown.isActive) return;
    if (resendMutation.isPending) return;
    resendMutation.mutate(
      { email: safeEmail },
      {
        onSuccess: () => {
          countdown.start();
          setOtp('');
          setCodeInvalidBanner(false);
          setResendFeedback({ type: 'success', message: t('screen2.resendSuccess') });
        },
        onError: (err) => {
          setResendFeedback({
            type: 'error',
            message: err instanceof ApiError ? err.message : t('screen2.resendError'),
          });
        },
      },
    );
  };

  const otpComplete = otp.length === OTP_LENGTH;
  const canResend = !countdown.isActive && !resendMutation.isPending;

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

          {codeInvalidBanner ? (
            <Text style={styles.codeInvalidBanner} accessibilityRole="alert">
              {t('screen2.codeInvalidBanner')}
            </Text>
          ) : null}

          <OtpInput
            value={otp}
            onChange={handleOtpChange}
            onComplete={navigateToReset}
            length={OTP_LENGTH}
            getAccessibilityLabel={(position, total) =>
              t('screen2.otpAccessibilityLabel', { position, total })
            }
            accessibilityHint={t('screen2.otpAccessibilityHint')}
          />

          <View style={styles.resendBlock}>
            <Pressable
              onPress={handleResend}
              disabled={!canResend}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canResend, busy: resendMutation.isPending }}
              style={({ pressed }) => [
                styles.resendButton,
                pressed && canResend && styles.btnPressed,
              ]}
            >
              {resendMutation.isPending ? (
                <ActivityIndicator color={theme.colors.text.brand} />
              ) : (
                <Text style={[styles.resendText, !canResend && styles.resendTextDisabled]}>
                  {countdown.isActive
                    ? t('screen2.resendCountdown', { seconds: countdown.seconds })
                    : t('screen2.resendButton')}
                </Text>
              )}
            </Pressable>
            {resendFeedback ? (
              <Text
                style={[
                  styles.feedback,
                  resendFeedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError,
                ]}
                accessibilityRole="alert"
              >
                {resendFeedback.message}
              </Text>
            ) : null}
          </View>

          <PrimaryButton
            label={t('screen2.verifyButton')}
            onPress={handleVerifyPress}
            disabled={!otpComplete}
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
    codeInvalidBanner: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.error,
      backgroundColor: theme.colors.bg.surface,
      textAlign: 'center',
    },
    resendBlock: {
      alignItems: 'center',
      gap: theme.spacing[1],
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
    feedback: {
      ...theme.typography.body.sm,
      textAlign: 'center',
    },
    feedbackSuccess: {
      color: theme.colors.text.success,
    },
    feedbackError: {
      color: theme.colors.text.error,
    },
    btnPressed: {
      opacity: 0.7,
    },
  });
}
