import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { useMemo } from 'react';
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
import { TextField } from '@/components/forms/TextField';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { useForgotPassword } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

interface EmailForm {
  email: string;
}

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('forgotPassword');
  const router = useRouter();

  // Local schema (Register pattern): captures t() in the closure so
  // error messages render in the current locale at validation time.
  const resolver = useMemo(() => {
    const schema = z.object({
      email: z.string().min(1, t('errors.emailRequired')).email(t('errors.emailInvalid')),
    });
    return zodResolver(schema);
  }, [t]);

  const {
    control,
    handleSubmit,
    formState: { isValid, errors },
  } = useForm<EmailForm>({
    resolver,
    mode: 'onChange',
    defaultValues: { email: '' },
  });

  const forgotPasswordMutation = useForgotPassword();

  const handleBack = () => {
    router.back();
  };

  const onSubmit = (data: EmailForm) => {
    const trimmedEmail = data.email.trim();
    forgotPasswordMutation.mutate(
      { email: trimmedEmail },
      {
        onSuccess: () => {
          // Backend ALWAYS returns 200 (anti-enumeration), so any non-error
          // path means "we accepted the request" — navigate forward. If the
          // email doesn't exist or is in cooldown, the back silently noops.
          router.push({
            pathname: '/(auth)/forgot-password-code',
            params: { email: trimmedEmail },
          });
        },
      },
    );
  };

  const handleSubmitPress = () => {
    void handleSubmit(onSubmit)();
  };

  const serverErrorMessage =
    forgotPasswordMutation.error instanceof ApiError
      ? forgotPasswordMutation.error.message
      : forgotPasswordMutation.error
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
            <Text style={styles.title}>{t('screen1.title')}</Text>
            <Text style={styles.subtitle}>{t('screen1.subtitle')}</Text>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  ref={ref}
                  label={t('screen1.emailLabel')}
                  placeholder={t('screen1.emailPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  leftIcon={<Mail size={theme.iconSize.md} color={theme.colors.icon.default} />}
                />
              )}
            />
            {serverErrorMessage ? (
              <Text style={styles.serverError} accessibilityRole="alert">
                {serverErrorMessage}
              </Text>
            ) : null}
          </View>

          <PrimaryButton
            label={t('screen1.submitButton')}
            onPress={handleSubmitPress}
            loading={forgotPasswordMutation.isPending}
            disabled={!isValid || forgotPasswordMutation.isPending}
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
    form: { gap: theme.spacing[2] },
    serverError: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
    },
  });
}
