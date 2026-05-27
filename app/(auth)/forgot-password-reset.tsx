import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { ApiError } from '@/api/error';
import { PasswordStrengthChecks } from '@/components/feature/PasswordStrengthChecks';
import { PasswordField } from '@/components/forms/PasswordField';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SuccessModal } from '@/components/ui/SuccessModal';
import { useTheme } from '@/hooks/ui/useTheme';
import { useResetPassword } from '@/queries/auth.queries';
import { passwordSchema } from '@/validators/auth.schema';

import type { Theme } from '@/theme';

const SUCCESS_AUTO_CLOSE_MS = 1500;

interface ResetForm {
  newPassword: string;
  confirmPassword: string;
}

export default function ForgotPasswordResetScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('forgotPassword');
  const router = useRouter();

  const { email, code } = useLocalSearchParams<{ email?: string; code?: string }>();
  const safeEmail = typeof email === 'string' && email.length > 0 ? email : '';
  const safeCode = typeof code === 'string' && code.length > 0 ? code : '';

  const [successVisible, setSuccessVisible] = useState(false);
  const [newPasswordFocused, setNewPasswordFocused] = useState(false);

  const resetMutation = useResetPassword();

  // Guard: any missing param means a deeplink / stale nav. Bounce to
  // the start of the flow so the user re-enters email + code.
  useEffect(() => {
    if (!safeEmail || !safeCode) {
      router.replace('/(auth)/forgot-password');
    }
  }, [safeEmail, safeCode, router]);

  // Inline schema. newPassword reuses the central passwordSchema
  // (min 8 + uppercase + digit); since the field never renders its
  // own error message (the live PasswordStrengthChecks is the source
  // of policy feedback), Zod's default English messages don't surface
  // to the user — they only gate isValid so the submit button stays
  // disabled until the password is acceptable.
  const resolver = useMemo(() => {
    const schema = z
      .object({
        newPassword: passwordSchema,
        confirmPassword: z.string().min(1, t('errors.confirmRequired')),
      })
      .refine((data) => data.newPassword === data.confirmPassword, {
        message: t('errors.confirmMismatch'),
        path: ['confirmPassword'],
      });
    return zodResolver(schema);
  }, [t]);

  const {
    control,
    handleSubmit,
    watch,
    formState: { isValid, errors },
  } = useForm<ResetForm>({
    resolver,
    mode: 'onChange',
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const newPasswordValue = watch('newPassword');
  const showChecks = newPasswordFocused || newPasswordValue.length > 0;

  const handleBack = () => {
    router.back();
  };

  const onSubmit = (data: ResetForm) => {
    if (!safeEmail || !safeCode) return;
    // URL param is `code` (UI semantics — "the 6-digit code from the
    // email"), but the back's reset-password DTO calls this same
    // value `token`. We mirror the back's wire name here only.
    resetMutation.mutate(
      { email: safeEmail, token: safeCode, newPassword: data.newPassword },
      {
        onSuccess: () => {
          setSuccessVisible(true);
        },
        onError: (err) => {
          // The back returns 400 TOKEN_INVALID for both wrong and
          // expired codes. Bounce to the code screen with an error
          // flag so the user can fix the code without re-typing their
          // new password. Any other error stays inline so the user
          // can retry without losing the form state.
          if (err instanceof ApiError && err.code === 'TOKEN_INVALID') {
            router.replace({
              pathname: '/(auth)/forgot-password-code',
              params: { email: safeEmail, error: 'code_invalid' },
            });
          }
        },
      },
    );
  };

  const handleSavePress = () => {
    void handleSubmit(onSubmit)();
  };

  const handleSuccessClose = () => {
    setSuccessVisible(false);
    // dismissAll() pops the entire forgot-password sub-stack
    // (Pantalla 1 + 2 + 3) before replace() lands the user on Login.
    // Without dismissAll, the previous screens stay in the stack and
    // the Android hardware back button on Login walks the user back
    // through a flow they already completed. canDismiss guards
    // against calling dismissAll when the stack is already at base.
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace({
      pathname: '/(auth)/login',
      params: { email: safeEmail },
    });
  };

  // Auto-close the success modal after 1.5s. The user can also tap
  // "Continue" to close it manually — both paths land on the same
  // handleSuccessClose.
  useEffect(() => {
    if (!successVisible) return undefined;
    const timer = setTimeout(handleSuccessClose, SUCCESS_AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
    // safeEmail and router are stable for the lifecycle of this screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [successVisible]);

  const inlineError =
    resetMutation.error instanceof ApiError && resetMutation.error.code !== 'TOKEN_INVALID'
      ? resetMutation.error.message
      : resetMutation.error && !(resetMutation.error instanceof ApiError)
        ? t('errors.network')
        : null;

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
            <Text style={styles.title}>{t('screen3.title')}</Text>
            <Text style={styles.subtitle}>{t('screen3.subtitle')}</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.newPasswordBlock}>
              <Controller
                control={control}
                name="newPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <PasswordField
                    label={t('screen3.newPasswordLabel')}
                    placeholder={t('screen3.newPasswordPlaceholder')}
                    value={value}
                    onChangeText={onChange}
                    onBlur={() => {
                      onBlur();
                      setNewPasswordFocused(false);
                    }}
                    onFocus={() => setNewPasswordFocused(true)}
                    textContentType="newPassword"
                  />
                )}
              />
              {showChecks ? <PasswordStrengthChecks password={newPasswordValue} /> : null}
            </View>

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <PasswordField
                  label={t('screen3.confirmPasswordLabel')}
                  placeholder={t('screen3.confirmPasswordPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.confirmPassword?.message}
                  textContentType="newPassword"
                />
              )}
            />
          </View>

          {inlineError ? (
            <Text style={styles.serverError} accessibilityRole="alert">
              {inlineError}
            </Text>
          ) : null}

          <PrimaryButton
            label={t('screen3.submitButton')}
            onPress={handleSavePress}
            loading={resetMutation.isPending}
            disabled={!isValid || resetMutation.isPending}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <SuccessModal
        visible={successVisible}
        title={t('successModal.title')}
        message={t('successModal.description')}
        buttonLabel={t('successModal.confirm')}
        onClose={handleSuccessClose}
      />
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
    form: { gap: theme.spacing[4] },
    newPasswordBlock: { gap: theme.spacing[2] },
    serverError: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
      textAlign: 'center',
    },
  });
}
