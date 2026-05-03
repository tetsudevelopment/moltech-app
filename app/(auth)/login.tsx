import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Mail } from 'lucide-react-native';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { ApiError } from '@/api/error';
import { PasswordField } from '@/components/forms/PasswordField';
import { TextField } from '@/components/forms/TextField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { useLogin } from '@/queries/auth.queries';

import type { Theme } from '@/theme';
import type { LoginInput } from '@/validators/auth.schema';

// Form values mirror LoginInputSchema exactly. We keep the type linked to
// the validator so a server-side field addition surfaces as a TS error
// in the mutation site, not a silent drift.
type LoginForm = LoginInput;

export default function LoginScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const login = useLogin();

  // Schema is built inside the component so the Zod messages flow through
  // i18n. `t` is a stable reference from i18next, so the memo only rebuilds
  // when the language actually changes.
  const resolver = useMemo(() => {
    const schema = z.object({
      email: z.email({ message: t('login.email.error', { ns: 'auth' }) }),
      password: z.string().min(1, { message: t('login.password.error', { ns: 'auth' }) }),
    });
    return zodResolver(schema);
  }, [t]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver,
    defaultValues: { email: '', password: '' },
    mode: 'onBlur',
  });

  const onSubmit = (data: LoginForm) => {
    login.mutate(data);
  };

  // RHF's handleSubmit returns a Promise. Wrap it in a void-returning
  // callback so it can be passed to event props (onPress, onSubmitEditing)
  // without tripping @typescript-eslint/no-misused-promises.
  const handleSubmitPress = () => {
    void handleSubmit(onSubmit)();
  };

  const serverErrorMessage =
    login.error instanceof ApiError
      ? login.error.message
      : login.error
        ? t('login.errors.generic', { ns: 'auth' })
        : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.brand}>{t('brand.name')}</Text>
            <Text style={styles.tagline}>{t('brand.tagline')}</Text>
          </View>

          <View style={styles.card}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  ref={ref}
                  label={t('login.email.label', { ns: 'auth' })}
                  placeholder={t('login.email.placeholder', { ns: 'auth' })}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  leftIcon={<Mail size={theme.iconSize.md} color={theme.colors.icon.default} />}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <PasswordField
                  ref={ref}
                  label={t('login.password.label', { ns: 'auth' })}
                  placeholder={t('login.password.placeholder', { ns: 'auth' })}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  returnKeyType="go"
                  onSubmitEditing={handleSubmitPress}
                  leftIcon={<Lock size={theme.iconSize.md} color={theme.colors.icon.default} />}
                />
              )}
            />

            {serverErrorMessage ? (
              <View style={styles.serverError}>
                <Text style={styles.serverErrorText}>{serverErrorMessage}</Text>
              </View>
            ) : null}

            <PrimaryButton
              label={t('login.submit', { ns: 'auth' })}
              onPress={handleSubmitPress}
              loading={login.isPending}
              rightIcon={<ArrowRight size={theme.iconSize.md} color={theme.colors.text.inverse} />}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    flex: {
      flex: 1,
    },
    scroll: {
      flexGrow: 1,
      padding: theme.spacing[5],
      gap: theme.spacing[8],
      justifyContent: 'center',
    },
    header: {
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    brand: {
      ...theme.typography.display.md,
      color: theme.colors.text.brand,
    },
    tagline: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.xl,
      padding: theme.spacing[5],
      gap: theme.spacing[4],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    serverError: {
      backgroundColor: theme.colors.status.errorTint,
      borderRadius: theme.radii.md,
      padding: theme.spacing[3],
    },
    serverErrorText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
    },
  });
}
