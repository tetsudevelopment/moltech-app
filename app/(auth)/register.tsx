import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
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
import { Checkbox } from '@/components/forms/Checkbox';
import { CountrySelect } from '@/components/forms/CountrySelect';
import { PasswordField } from '@/components/forms/PasswordField';
import { PhoneField } from '@/components/forms/PhoneField';
import { TextField } from '@/components/forms/TextField';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useRegister } from '@/queries/auth.queries';
import { lightTheme } from '@/theme';
import { passwordSchema } from '@/validators/auth.schema';

import type { Theme } from '@/theme';

interface RegisterForm {
  nombres: string;
  apellidos: string;
  ciudad: string;
  telefono: string;
  direccion: string;
  email: string;
  password: string;
  aceptaPolitica: boolean;
}

export default function RegisterScreen() {
  const theme = lightTheme;
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const router = useRouter();
  const register = useRegister();

  const resolver = useMemo(() => {
    const schema = z.object({
      nombres: z
        .string()
        .min(1, t('register.fields.nombres.errorRequired', { ns: 'auth' }))
        .min(2, t('register.fields.nombres.errorMinLength', { ns: 'auth' })),
      apellidos: z
        .string()
        .min(1, t('register.fields.apellidos.errorRequired', { ns: 'auth' }))
        .min(2, t('register.fields.apellidos.errorMinLength', { ns: 'auth' })),
      ciudad: z.string().min(1, t('register.fields.ciudad.errorRequired', { ns: 'auth' })),
      telefono: z
        .string()
        .min(1, t('register.fields.telefono.errorRequired', { ns: 'auth' }))
        .regex(/^\d{10}$/, t('register.fields.telefono.errorFormat', { ns: 'auth' })),
      direccion: z.string().min(1, t('register.fields.direccion.errorRequired', { ns: 'auth' })),
      email: z.email(t('register.fields.email.errorFormat', { ns: 'auth' })),
      password: z
        .string()
        .min(1, t('register.fields.password.errorRequired', { ns: 'auth' }))
        .superRefine((value, ctx) => {
          // Delegate the policy (min 8 + uppercase + digit) to the central
          // passwordSchema so Register stays in lockstep with Cambiar
          // Contraseña. Map Zod's failure codes back to Register's i18n
          // keys to preserve the localized inline error UX.
          const result = passwordSchema.safeParse(value);
          if (result.success) return;
          const codes = new Set(result.error.issues.map((issue) => issue.code));
          if (codes.has('too_small')) {
            ctx.addIssue({
              code: 'custom',
              message: t('register.fields.password.errorMinLength', { ns: 'auth' }),
            });
            return;
          }
          if (codes.has('invalid_format')) {
            ctx.addIssue({
              code: 'custom',
              message: t('register.fields.password.errorPolicy', { ns: 'auth' }),
            });
          }
        }),
      aceptaPolitica: z.boolean().refine((val) => val === true, {
        message: t('register.policy.errorRequired', { ns: 'auth' }),
      }),
    });
    return zodResolver(schema);
  }, [t]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver,
    defaultValues: {
      nombres: '',
      apellidos: '',
      ciudad: '',
      telefono: '',
      direccion: '',
      email: '',
      password: '',
      aceptaPolitica: false,
    },
    mode: 'onBlur',
  });

  const onSubmit = (data: RegisterForm) => {
    register.mutate(
      {
        nombres: data.nombres,
        apellidos: data.apellidos,
        email: data.email,
        telefono: data.telefono,
        password: data.password,
        // Zod-validated narrow: the resolver refines aceptaPolitica to true
        // before this handler runs, so the runtime value is always true.
        aceptaPolitica: data.aceptaPolitica as true,
      },
      {
        onSuccess: () => {
          // Mock no longer persists tokens (Bloque 25 fix), so no logout
          // workaround is needed. When the real backend lands it will
          // return 'verification_pending' here without issuing tokens,
          // and this navigation continues to be the right next step.
          router.replace('/(auth)/register-success');
        },
      },
    );
  };

  const handleSubmitPress = () => {
    void handleSubmit(onSubmit)();
  };

  const navigateToLogin = () => {
    router.replace('/(auth)/login');
  };

  const serverErrorMessage =
    register.error instanceof ApiError
      ? register.error.message
      : register.error
        ? t('register.errors.generic', { ns: 'auth' })
        : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <MoltechLogo />
          </View>

          <View style={styles.card}>
            <View style={styles.titleSection}>
              <Text style={styles.title}>{t('register.title', { ns: 'auth' })}</Text>
              <Text style={styles.subtitle}>{t('register.subtitle', { ns: 'auth' })}</Text>
            </View>

            <View style={styles.row}>
              <View style={styles.col}>
                <Controller
                  control={control}
                  name="nombres"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <TextField
                      ref={ref}
                      theme={theme}
                      label={t('register.fields.nombres.label', { ns: 'auth' })}
                      placeholder={t('register.fields.nombres.placeholder', { ns: 'auth' })}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.nombres?.message}
                      autoCapitalize="words"
                    />
                  )}
                />
              </View>
              <View style={styles.col}>
                <Controller
                  control={control}
                  name="apellidos"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <TextField
                      ref={ref}
                      theme={theme}
                      label={t('register.fields.apellidos.label', { ns: 'auth' })}
                      placeholder={t('register.fields.apellidos.placeholder', { ns: 'auth' })}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.apellidos?.message}
                      autoCapitalize="words"
                    />
                  )}
                />
              </View>
            </View>

            <CountrySelect theme={theme} label={t('register.fields.pais.label', { ns: 'auth' })} />

            <View style={styles.row}>
              <View style={styles.col}>
                <Controller
                  control={control}
                  name="ciudad"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <TextField
                      ref={ref}
                      theme={theme}
                      label={t('register.fields.ciudad.label', { ns: 'auth' })}
                      placeholder={t('register.fields.ciudad.placeholder', { ns: 'auth' })}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.ciudad?.message}
                      autoCapitalize="words"
                    />
                  )}
                />
              </View>
              <View style={styles.col}>
                <Controller
                  control={control}
                  name="telefono"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <PhoneField
                      ref={ref}
                      theme={theme}
                      label={t('register.fields.telefono.label', { ns: 'auth' })}
                      placeholder={t('register.fields.telefono.placeholder', { ns: 'auth' })}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.telefono?.message}
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="direccion"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  ref={ref}
                  theme={theme}
                  label={t('register.fields.direccion.label', { ns: 'auth' })}
                  placeholder={t('register.fields.direccion.placeholder', { ns: 'auth' })}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.direccion?.message}
                  autoCapitalize="sentences"
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  ref={ref}
                  theme={theme}
                  label={t('register.fields.email.label', { ns: 'auth' })}
                  placeholder={t('register.fields.email.placeholder', { ns: 'auth' })}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <PasswordField
                  ref={ref}
                  theme={theme}
                  label={t('register.fields.password.label', { ns: 'auth' })}
                  placeholder={t('register.fields.password.placeholder', { ns: 'auth' })}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="aceptaPolitica"
              render={({ field: { onChange, value } }) => (
                <Checkbox
                  theme={theme}
                  checked={value}
                  onChange={onChange}
                  error={errors.aceptaPolitica?.message}
                >
                  <Text style={styles.policyText}>
                    {t('register.policy.prefix', { ns: 'auth' })}
                    <Text
                      style={styles.policyLink}
                      onPress={() => router.push('/politica-privacidad')}
                    >
                      {t('register.policy.linkText', { ns: 'auth' })}
                    </Text>
                    {t('register.policy.suffix', { ns: 'auth' })}
                  </Text>
                  {errors.aceptaPolitica?.message ? (
                    <Text style={styles.errorText}>{errors.aceptaPolitica.message}</Text>
                  ) : null}
                </Checkbox>
              )}
            />

            {serverErrorMessage ? (
              <Text style={styles.serverError}>{serverErrorMessage}</Text>
            ) : null}

            <PrimaryButton
              theme={theme}
              label={t('register.submit', { ns: 'auth' })}
              onPress={handleSubmitPress}
              loading={register.isPending}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>{t('register.haveAccount', { ns: 'auth' })} </Text>
              <Pressable onPress={navigateToLogin} accessibilityRole="link">
                <Text style={styles.loginLink}>{t('register.loginLink', { ns: 'auth' })}</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.footer}>{t('register.footer', { ns: 'auth' })}</Text>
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
    flex: { flex: 1 },
    scroll: {
      flexGrow: 1,
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[4],
    },
    header: {
      alignItems: 'center',
      marginTop: theme.spacing[2],
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[5],
      gap: theme.spacing[4],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    titleSection: {
      gap: theme.spacing[1],
      marginBottom: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    row: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    col: {
      flex: 1,
    },
    policyText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.primary,
    },
    policyLink: {
      color: theme.colors.text.brand,
    },
    errorText: {
      ...theme.typography.body.sm,
      color: theme.colors.status.error,
      marginTop: theme.spacing[1],
    },
    serverError: {
      ...theme.typography.body.sm,
      color: theme.colors.status.error,
      backgroundColor: theme.colors.bg.canvas,
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
    },
    loginRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    loginText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    loginLink: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    footer: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      paddingHorizontal: theme.spacing[3],
    },
  });
}
