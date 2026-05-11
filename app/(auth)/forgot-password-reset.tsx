import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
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

import { PasswordStrengthChecks } from '@/components/feature/PasswordStrengthChecks';
import { PasswordField } from '@/components/forms/PasswordField';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SuccessModal } from '@/components/ui/SuccessModal';
import { useTheme } from '@/hooks/ui/useTheme';
import { setMockPassword } from '@/mocks/credentials';
import { passwordSchema } from '@/validators/auth.schema';

import type { Theme } from '@/theme';

const SUBMIT_LATENCY_MS = 800;

interface ResetForm {
  newPassword: string;
  confirmPassword: string;
}

export default function ForgotPasswordResetScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('forgotPassword');
  const router = useRouter();

  const { email } = useLocalSearchParams<{ email?: string }>();
  const safeEmail = typeof email === 'string' && email.length > 0 ? email : '';

  const [successVisible, setSuccessVisible] = useState(false);
  const [newPasswordFocused, setNewPasswordFocused] = useState(false);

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
    formState: { isValid, isSubmitting, errors },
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

  const onSubmit = async (data: ResetForm) => {
    await new Promise((resolve) => setTimeout(resolve, SUBMIT_LATENCY_MS));
    setMockPassword(data.newPassword);
    setSuccessVisible(true);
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

          <PrimaryButton
            label={t('screen3.submitButton')}
            onPress={handleSavePress}
            loading={isSubmitting}
            disabled={!isValid || isSubmitting}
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
  });
}
