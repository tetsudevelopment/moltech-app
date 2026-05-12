import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowRight, Lock, User } from 'lucide-react-native';
import { useMemo, useState } from 'react';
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
import { PasswordField } from '@/components/forms/PasswordField';
import { TextField } from '@/components/forms/TextField';
import { FacebookIcon, GoogleIcon } from '@/components/ui/icons';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useLogin } from '@/queries/auth.queries';
import { lightTheme } from '@/theme';

import type { Theme } from '@/theme';
import type { LoginInput } from '@/validators/auth.schema';

type LoginForm = LoginInput;

export default function LoginScreen() {
  // Login is forced to light theme (Figma reference; dark variant TBD).
  const theme = lightTheme;
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const router = useRouter();
  const login = useLogin();

  // Pre-filled email when the user lands here from the Forgot Password
  // success flow. Undefined for the regular login entry, in which case
  // the field stays empty. Read once at mount; subsequent param
  // changes are ignored because the form already has its defaultValues
  // committed by then.
  const { email: prefilledEmail } = useLocalSearchParams<{ email?: string }>();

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
    defaultValues: {
      email: typeof prefilledEmail === 'string' ? prefilledEmail : '',
      password: '',
    },
    mode: 'onBlur',
  });

  const onSubmit = (data: LoginForm) => {
    login.mutate(data);
  };

  const handleSubmitPress = () => {
    void handleSubmit(onSubmit)();
  };

  // Social login is not implemented yet. Tapping the Google/Facebook
  // buttons opens an informational modal. Two separate states (visible
  // boolean + provider name) avoid an empty interpolation flash during
  // the Modal's fade-out animation: collapsing both into a nullable
  // provider would re-render the message with `provider: null` while
  // the modal is still on screen fading out.
  const [comingSoonVisible, setComingSoonVisible] = useState(false);
  const [comingSoonProvider, setComingSoonProvider] = useState<'Google' | 'Facebook'>('Google');

  const handleShowComingSoon = (provider: 'Google' | 'Facebook') => {
    setComingSoonProvider(provider);
    setComingSoonVisible(true);
  };

  const handleCloseComingSoon = () => {
    setComingSoonVisible(false);
  };

  const navigateToRegister = () => {
    router.push('/(auth)/register');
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
          {/* HEADER — logo + tagline */}
          <View style={styles.header}>
            <MoltechLogo />
            <Text style={styles.tagline}>{t('login.tagline', { ns: 'auth' })}</Text>
          </View>

          {/* CARD — form */}
          <View style={styles.card}>
            {/* Email field */}
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  theme={theme}
                  ref={ref}
                  label={t('login.email.label', { ns: 'auth' })}
                  placeholder={t('login.email.placeholder', { ns: 'auth' })}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  leftIcon={<User size={theme.iconSize.md} color={theme.colors.icon.default} />}
                />
              )}
            />

            {/* Password label row with forgot link */}
            <View style={styles.passwordLabelRow}>
              <Text style={styles.passwordLabel}>{t('login.password.label', { ns: 'auth' })}</Text>
              <Pressable
                onPress={() => router.push('/(auth)/forgot-password')}
                accessibilityRole="link"
              >
                <Text style={styles.forgotLink}>{t('login.password.forgot', { ns: 'auth' })}</Text>
              </Pressable>
            </View>

            {/* Password field — label rendered manually above to fit forgot link */}
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <PasswordField
                  theme={theme}
                  ref={ref}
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
              <Text style={styles.serverError}>{serverErrorMessage}</Text>
            ) : null}

            <PrimaryButton
              theme={theme}
              label={t('login.submit', { ns: 'auth' })}
              onPress={handleSubmitPress}
              loading={login.isPending}
              rightIcon={<ArrowRight size={theme.iconSize.md} color={theme.colors.text.inverse} />}
            />
          </View>

          {/* REGISTER LINK */}
          <View style={styles.registerRow}>
            <Text style={styles.registerText}>{t('login.noAccount', { ns: 'auth' })} </Text>
            <Pressable onPress={navigateToRegister} accessibilityRole="link">
              <Text style={styles.registerLink}>{t('login.registerLink', { ns: 'auth' })}</Text>
            </Pressable>
          </View>

          {/* DIVIDER */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('login.continueWith', { ns: 'auth' })}</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* SOCIAL BUTTONS */}
          <View style={styles.socialRow}>
            <Pressable
              onPress={() => handleShowComingSoon('Google')}
              accessibilityRole="button"
              accessibilityLabel={t('login.google', { ns: 'auth' })}
              style={styles.googleButton}
            >
              <GoogleIcon size={theme.iconSize.md} />
              <Text style={styles.googleText}>{t('login.google', { ns: 'auth' })}</Text>
            </Pressable>

            <Pressable
              onPress={() => handleShowComingSoon('Facebook')}
              accessibilityRole="button"
              accessibilityLabel={t('login.facebook', { ns: 'auth' })}
              style={styles.facebookButton}
            >
              <FacebookIcon size={theme.iconSize.md} />
              <Text style={styles.facebookText}>{t('login.facebook', { ns: 'auth' })}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={comingSoonVisible}
        onClose={handleCloseComingSoon}
        title={t('login.comingSoon.title', { ns: 'auth' })}
        message={t('login.comingSoon.message', {
          ns: 'auth',
          provider: comingSoonProvider,
        })}
        primaryAction={{
          label: t('login.comingSoon.action', { ns: 'auth' }),
          onPress: handleCloseComingSoon,
        }}
      />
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
      paddingVertical: theme.spacing[6],
      gap: theme.spacing[5],
    },
    header: {
      alignItems: 'center',
      gap: theme.spacing[3],
      marginTop: theme.spacing[4],
    },
    tagline: {
      ...theme.typography.body.lg,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[5],
      gap: theme.spacing[4],
      borderWidth: 1,
      // border.subtle does not exist in the theme; using border.default
      // (#EEEEEE) as the closest equivalent for the thin neutral border
      // shown in the Figma design.
      borderColor: theme.colors.border.default,
    },
    passwordLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: -theme.spacing[2], // tightens spacing toward password field below
    },
    passwordLabel: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    forgotLink: {
      ...theme.typography.body.sm,
      color: theme.colors.text.brand,
    },
    serverError: {
      ...theme.typography.body.sm,
      color: theme.colors.status.error,
      backgroundColor: theme.colors.bg.canvas,
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
    },
    registerRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    registerText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    registerLink: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      textDecorationLine: 'underline',
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.colors.border.default,
    },
    dividerText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 1,
    },
    socialRow: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    googleButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    googleText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    facebookButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
      // Hardcoded brand color (Facebook). Not a theme token because it
      // is a third-party brand requirement, not part of the MOLTECH palette.
      backgroundColor: '#1877F2',
      borderRadius: theme.radii.md,
    },
    facebookText: {
      ...theme.typographyVariants.bodyMdSemibold,
      // Hardcoded brand color (Facebook white). Same rationale as above.
      color: '#FFFFFF',
    },
  });
}
