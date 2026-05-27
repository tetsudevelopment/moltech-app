import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/error';
import { OtpInput } from '@/components/feature/OtpInput';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';
import { useResendCountdown } from '@/hooks/useResendCountdown';
import { useResendVerification, useVerifyEmail } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;
const FEEDBACK_AUTO_CLEAR_MS = 3000;

interface ResendFeedback {
  type: 'success' | 'error';
  message: string;
}

export default function VerifyCodeScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('registerVerification');
  const router = useRouter();

  const { email } = useLocalSearchParams<{ email?: string }>();
  const safeEmail = typeof email === 'string' && email.length > 0 ? email : '';

  const [code, setCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | undefined>(undefined);
  const [resendFeedback, setResendFeedback] = useState<ResendFeedback | null>(null);

  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();
  const countdown = useResendCountdown(RESEND_COOLDOWN_SECONDS);

  // Email guard: a missing param means the user got here via deeplink
  // or a stale navigation state. Bounce to /login with a banner instead
  // of silently failing the verify call.
  useEffect(() => {
    if (!safeEmail) {
      router.replace({ pathname: '/(auth)/login', params: { error: 'missing_email' } });
    }
  }, [safeEmail, router]);

  // Mirror the backend's 60s per-email cooldown. The back already sent
  // a code when register completed, so we start the countdown on mount
  // — preventing the silent 200-null path the back returns inside its
  // cooldown window.
  useEffect(() => {
    if (!safeEmail) return;
    countdown.start();
    // countdown.start is referentially stable via useCallback inside the hook
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeEmail]);

  useEffect(() => {
    if (!resendFeedback) return undefined;
    const timer = setTimeout(() => setResendFeedback(null), FEEDBACK_AUTO_CLEAR_MS);
    return () => clearTimeout(timer);
  }, [resendFeedback]);

  const submitVerify = (codeToSubmit: string) => {
    if (verifyMutation.isPending) return;
    if (!safeEmail) return;
    setVerifyError(undefined);
    verifyMutation.mutate(
      { email: safeEmail, code: codeToSubmit },
      {
        onSuccess: () => {
          router.replace('/(tabs)/escanear');
        },
        onError: (err) => {
          setVerifyError(
            err instanceof ApiError
              ? t('verifyCode.errors.invalid')
              : t('verifyCode.errors.network'),
          );
          setCode('');
        },
      },
    );
  };

  const handleVerifyPress = () => {
    if (code.length !== CODE_LENGTH) {
      setVerifyError(t('verifyCode.errors.incomplete'));
      return;
    }
    submitVerify(code);
  };

  const handleResend = () => {
    if (!safeEmail) return;
    if (countdown.isActive) return;
    if (resendMutation.isPending) return;
    resendMutation.mutate(
      { email: safeEmail },
      {
        onSuccess: () => {
          countdown.start();
          setResendFeedback({ type: 'success', message: t('resend.success') });
        },
        onError: (err) => {
          setResendFeedback({
            type: 'error',
            message: err instanceof ApiError ? err.message : t('resend.error'),
          });
        },
      },
    );
  };

  const handleBack = () => {
    router.replace({ pathname: '/(auth)/register-success', params: { email: safeEmail } });
  };

  const isVerifying = verifyMutation.isPending;
  const isResending = resendMutation.isPending;
  const verifyDisabled = isVerifying || code.length !== CODE_LENGTH;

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
        <View style={styles.headerSide} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('verifyCode.title')}</Text>
          <Text style={styles.subtitle}>{t('verifyCode.subtitle', { email: safeEmail })}</Text>
        </View>

        <OtpInput
          value={code}
          onChange={(next) => {
            setCode(next);
            if (verifyError) setVerifyError(undefined);
          }}
          onComplete={submitVerify}
          length={CODE_LENGTH}
          error={verifyError}
          getAccessibilityLabel={(position, total) =>
            t('verifyCode.otpAccessibilityLabel', { position, total })
          }
          accessibilityHint={t('verifyCode.otpAccessibilityHint')}
        />

        <View style={styles.resendBlock}>
          <Text style={styles.resendQuestion}>{t('verifyCode.noCode')}</Text>
          <Pressable
            onPress={handleResend}
            disabled={countdown.isActive || isResending}
            accessibilityRole="button"
            accessibilityState={{ disabled: countdown.isActive || isResending }}
          >
            <Text
              style={[
                styles.resendLink,
                (countdown.isActive || isResending) && styles.resendLinkDisabled,
              ]}
            >
              {countdown.isActive
                ? t('verifyCode.resendCooldown', { seconds: countdown.seconds })
                : t('verifyCode.resend')}
            </Text>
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

        <Pressable
          onPress={handleVerifyPress}
          disabled={verifyDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: verifyDisabled }}
          style={({ pressed }) => [
            styles.actionButton,
            verifyDisabled ? styles.primaryActionDisabled : styles.primaryAction,
            pressed && !verifyDisabled && styles.btnPressed,
          ]}
        >
          {isVerifying ? (
            <ActivityIndicator color={theme.colors.text.inverse} />
          ) : (
            <Text style={styles.primaryActionText}>{t('verifyCode.verify')}</Text>
          )}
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
    feedback: {
      ...theme.typography.body.sm,
      textAlign: 'center',
      paddingTop: theme.spacing[1],
    },
    feedbackSuccess: {
      color: theme.colors.text.success,
    },
    feedbackError: {
      color: theme.colors.text.error,
    },
    actionButton: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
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
