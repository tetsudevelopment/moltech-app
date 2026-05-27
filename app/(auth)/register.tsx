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
import { LoadingOverlay } from '@/components/ui/LoadingOverlay';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useRegister } from '@/queries/auth.queries';
import { lightTheme } from '@/theme';
import { COLOMBIAN_MOBILE_LOCAL_REGEX, passwordSchema } from '@/validators/auth.schema';

import type { Theme } from '@/theme';

interface RegisterForm {
  firstName: string;
  lastName: string;
  ciudad: string;
  phone: string;
  direccion: string;
  email: string;
  password: string;
  acceptedPolicy: boolean;
}

export default function RegisterScreen() {
  const theme = lightTheme;
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const router = useRouter();
  const register = useRegister();

  const resolver = useMemo(() => {
    const schema = z.object({
      firstName: z
        .string()
        .min(1, t('register.fields.nombres.errorRequired', { ns: 'auth' }))
        .min(2, t('register.fields.nombres.errorMinLength', { ns: 'auth' })),
      lastName: z
        .string()
        .min(1, t('register.fields.apellidos.errorRequired', { ns: 'auth' }))
        .min(2, t('register.fields.apellidos.errorMinLength', { ns: 'auth' })),
      ciudad: z.string().min(1, t('register.fields.ciudad.errorRequired', { ns: 'auth' })),
      phone: z
        .string()
        .min(1, t('register.fields.telefono.errorRequired', { ns: 'auth' }))
        // PhoneField shows "+57" as a visual prefix; the value held by RHF
        // is just the 10 local digits, so we validate that shape here and
        // prepend "+57" at submit time before calling the back.
        .regex(
          COLOMBIAN_MOBILE_LOCAL_REGEX,
          t('register.fields.telefono.errorFormat', { ns: 'auth' }),
        ),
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
      acceptedPolicy: z.boolean().refine((val) => val === true, {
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
      firstName: '',
      lastName: '',
      ciudad: '',
      phone: '',
      direccion: '',
      email: '',
      password: '',
      acceptedPolicy: false,
    },
    mode: 'onBlur',
  });

  const onSubmit = (data: RegisterForm) => {
    register.mutate(
      {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        // Prepend the Colombia country prefix that PhoneField shows visually
        // but does not store in form state. Back regex requires +573XXXXXXXXX.
        phone: `+57${data.phone}`,
        password: data.password,
        // Zod-validated narrow: the resolver refines acceptedPolicy to true
        // before this handler runs, so the runtime value is always true.
        acceptedPolicy: data.acceptedPolicy as true,
      },
      {
        onSuccess: () => {
          // Backend returns 'verification_pending' without issuing tokens —
          // user must enter the email OTP before getting an active session.
          // Thread the email forward so register-success and verify-code
          // can call resend / verify with it.
          router.replace({
            pathname: '/(auth)/register-success',
            params: { email: data.email },
          });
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
    <>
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
                    name="firstName"
                    render={({ field: { onChange, onBlur, value, ref } }) => (
                      <TextField
                        ref={ref}
                        theme={theme}
                        label={t('register.fields.nombres.label', { ns: 'auth' })}
                        placeholder={t('register.fields.nombres.placeholder', { ns: 'auth' })}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={errors.firstName?.message}
                        autoCapitalize="words"
                      />
                    )}
                  />
                </View>
                <View style={styles.col}>
                  <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, onBlur, value, ref } }) => (
                      <TextField
                        ref={ref}
                        theme={theme}
                        label={t('register.fields.apellidos.label', { ns: 'auth' })}
                        placeholder={t('register.fields.apellidos.placeholder', { ns: 'auth' })}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={errors.lastName?.message}
                        autoCapitalize="words"
                      />
                    )}
                  />
                </View>
              </View>

              <CountrySelect
                theme={theme}
                label={t('register.fields.pais.label', { ns: 'auth' })}
              />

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
                    name="phone"
                    render={({ field: { onChange, onBlur, value, ref } }) => (
                      <PhoneField
                        ref={ref}
                        theme={theme}
                        label={t('register.fields.telefono.label', { ns: 'auth' })}
                        placeholder={t('register.fields.telefono.placeholder', { ns: 'auth' })}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={errors.phone?.message}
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
                name="acceptedPolicy"
                render={({ field: { onChange, value } }) => (
                  <Checkbox
                    theme={theme}
                    checked={value}
                    onChange={onChange}
                    error={errors.acceptedPolicy?.message}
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
                    {errors.acceptedPolicy?.message ? (
                      <Text style={styles.errorText}>{errors.acceptedPolicy.message}</Text>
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
      <LoadingOverlay
        visible={register.isPending}
        message={t('register.submitLoading', { ns: 'auth' })}
      />
    </>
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
