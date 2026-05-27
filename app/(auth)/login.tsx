import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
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
import { LoadingOverlay } from '@/components/ui/LoadingOverlay';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useLogin, useSocialLogin } from '@/queries/auth.queries';
import { queryKeys } from '@/queries/query-keys';
import { GoogleSignin, statusCodes } from '@/services/google-auth';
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
  const queryClient = useQueryClient();
  const login = useLogin();

  // Pre-filled email when the user lands here from the Forgot Password
  // success flow. Undefined for the regular login entry, in which case
  // the field stays empty. Read once at mount; subsequent param
  // changes are ignored because the form already has its defaultValues
  // committed by then.
  //
  // `error` is set by guards in other screens that redirect here when
  // they can't continue (e.g. verify-code receives no email). It maps
  // to a dismissible banner above the card.
  const { email: prefilledEmail, error: landingErrorCode } = useLocalSearchParams<{
    email?: string;
    error?: string;
  }>();

  const [landingError, setLandingError] = useState<string | null>(() => {
    if (typeof landingErrorCode === 'string' && landingErrorCode === 'missing_email') {
      return t('login.errors.missingEmail', { ns: 'auth' });
    }
    return null;
  });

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

  // Facebook social login is still pending — its button opens the legacy
  // "Coming Soon" modal. Google has its own wired-up handler below.
  const [comingSoonVisible, setComingSoonVisible] = useState(false);

  const handleShowFacebookComingSoon = () => {
    setComingSoonVisible(true);
  };

  const handleCloseComingSoon = () => {
    setComingSoonVisible(false);
  };

  // Google sign-in flow. Drives two pieces of UI:
  //   - socialError: an inline message rendered next to the email/password
  //     server error using the same style. Cleared on retry.
  //   - welcomeVisible: a one-shot welcome modal for brand-new users (when
  //     the back returns isNewUser: true after auto-creating the account).
  //     The redirect to /(tabs)/escanear happens via RootNavigator once the
  //     session lands in cache — no explicit navigation needed here.
  const socialLogin = useSocialLogin();
  const [socialError, setSocialError] = useState<string | null>(null);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  // Loading state for the welcome modal's "Continuar" button. Set true
  // while invalidateQueries is awaited so the user sees feedback (rather
  // than an inert button) during the brief gap before RootNavigator
  // redirects to /escanear.
  const [isClosingWelcome, setIsClosingWelcome] = useState(false);

  // Cross-block: while any auth action is in flight, every entry point
  // is disabled as a safety net. The LoadingOverlay covers the screen
  // and intercepts touches — the disabled state is the fallback in case
  // the overlay fails to render.
  const isBusy = login.isPending || socialLogin.isPending || isClosingWelcome;

  // Overlay-driving state. The overlay covers the screen during the
  // email-login and Google-login flows. The welcome modal's "Continuar"
  // button has its own inline loading because it's near-instant and an
  // overlay would feel heavy for that transition.
  const overlayVisible = login.isPending || socialLogin.isPending;
  const overlayMessage = login.isPending
    ? t('login.submitLoading', { ns: 'auth' })
    : t('login.googleLoading', { ns: 'auth' });

  const handleGoogleSignIn = async () => {
    setSocialError(null);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();
      if (result.type !== 'success') {
        // User cancelled the picker — silent, no error UI.
        return;
      }
      const { idToken } = result.data;
      if (idToken === null || idToken.length === 0) {
        setSocialError('Google no devolvió un id_token. Intentá de nuevo.');
        return;
      }
      const session = await socialLogin.mutateAsync({
        provider: 'google',
        idToken,
      });
      // Tokens + user are already persisted in SecureStore by the repository.
      // The auth session query is NOT invalidated here on purpose — see
      // useSocialLogin docs. We invalidate explicitly below so RootNavigator
      // picks up the session at the right moment:
      //   - isNewUser: show the welcome modal first; the modal's onClose
      //     handler invalidates and triggers the redirect.
      //   - returning user: invalidate immediately → RootNavigator redirects
      //     to /(tabs)/escanear on the next render, same as login/register.
      if (session.isNewUser) {
        setWelcomeVisible(true);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_ALREADY_EXISTS') {
        setSocialError(
          'Esta cuenta ya existe con email y contraseña. Iniciá sesión con tu contraseña.',
        );
        return;
      }
      if (err instanceof ApiError) {
        setSocialError(err.message);
        return;
      }
      // Google SDK error envelope (native module)
      if (err !== null && typeof err === 'object' && 'code' in err) {
        const { code } = err as { code: string };
        if (code === statusCodes.SIGN_IN_CANCELLED) return;
        if (code === statusCodes.IN_PROGRESS) {
          setSocialError('Hay un inicio de sesión en curso. Esperá un momento.');
          return;
        }
        if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          setSocialError('Google Play Services no está disponible. Actualizalo desde Play Store.');
          return;
        }
      }
      setSocialError(t('login.errors.generic', { ns: 'auth' }));
    }
  };

  const handleCloseWelcome = () => {
    // Await the invalidation inside an async IIFE so the auth session query
    // has refetched and RootNavigator already sees the active session by the
    // time the modal unmounts. Without awaiting, the modal could disappear
    // for one render before navigation kicks in — producing a flash of the
    // login screen. While awaiting, isClosingWelcome flips the primary
    // action into its loading state.
    setIsClosingWelcome(true);
    void (async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      setIsClosingWelcome(false);
      setWelcomeVisible(false);
    })();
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
    <>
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

            {landingError !== null ? (
              <View style={styles.landingBanner} accessibilityRole="alert">
                <Text style={styles.landingBannerText}>{landingError}</Text>
                <Pressable
                  onPress={() => setLandingError(null)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar"
                >
                  <Text style={styles.landingBannerDismiss}>×</Text>
                </Pressable>
              </View>
            ) : null}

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
                <Text style={styles.passwordLabel}>
                  {t('login.password.label', { ns: 'auth' })}
                </Text>
                <Pressable
                  onPress={() => router.push('/(auth)/forgot-password')}
                  accessibilityRole="link"
                >
                  <Text style={styles.forgotLink}>
                    {t('login.password.forgot', { ns: 'auth' })}
                  </Text>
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
                disabled={isBusy && !login.isPending}
                rightIcon={
                  <ArrowRight size={theme.iconSize.md} color={theme.colors.text.inverse} />
                }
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

            {/* SOCIAL ERROR (Google flow) */}
            {socialError !== null ? <Text style={styles.serverError}>{socialError}</Text> : null}

            {/* SOCIAL BUTTONS */}
            <View style={styles.socialRow}>
              <Pressable
                onPress={() => {
                  void handleGoogleSignIn();
                }}
                accessibilityRole="button"
                accessibilityLabel={t('login.google', { ns: 'auth' })}
                accessibilityState={{ disabled: isBusy }}
                style={styles.googleButton}
                disabled={isBusy}
              >
                <GoogleIcon size={theme.iconSize.md} />
                <Text style={styles.googleText}>{t('login.google', { ns: 'auth' })}</Text>
              </Pressable>

              <Pressable
                onPress={handleShowFacebookComingSoon}
                accessibilityRole="button"
                accessibilityLabel={t('login.facebook', { ns: 'auth' })}
                accessibilityState={{ disabled: isBusy }}
                style={styles.facebookButton}
                disabled={isBusy}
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
            provider: 'Facebook',
          })}
          primaryAction={{
            label: t('login.comingSoon.action', { ns: 'auth' }),
            onPress: handleCloseComingSoon,
          }}
        />

        <Modal
          visible={welcomeVisible}
          onClose={handleCloseWelcome}
          title={t('welcome.title', { ns: 'auth' })}
          message={t('welcome.message', { ns: 'auth' })}
          primaryAction={{
            label: isClosingWelcome
              ? t('welcome.continueLoading', { ns: 'auth' })
              : t('welcome.continue', { ns: 'auth' }),
            onPress: handleCloseWelcome,
            loading: isClosingWelcome,
          }}
        />
      </SafeAreaView>
      <LoadingOverlay visible={overlayVisible} message={overlayMessage} />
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
    landingBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.error,
      backgroundColor: theme.colors.bg.surface,
    },
    landingBannerText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
      flex: 1,
    },
    landingBannerDismiss: {
      ...theme.typography.heading.md,
      color: theme.colors.text.error,
      paddingHorizontal: theme.spacing[1],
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
