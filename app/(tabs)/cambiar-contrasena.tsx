import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useCallback, useState } from 'react';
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

import { PasswordStrengthChecks } from '@/components/feature/PasswordStrengthChecks';
import { PasswordField } from '@/components/forms/PasswordField';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SuccessModal } from '@/components/ui/SuccessModal';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { getMockPassword, setMockPassword } from '@/mocks/credentials';
import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from '@/validators/changePassword.schema';

import type { Theme } from '@/theme';

const SUBMIT_LATENCY_MS = 800;

export default function CambiarContrasenaScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('cambiarContrasena');
  const router = useRouter();

  const [discardModalVisible, setDiscardModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [newPasswordFocused, setNewPasswordFocused] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setError,
    formState: { isValid, isSubmitting, isDirty, errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onChange',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const newPasswordValue = watch('newPassword');
  const showChecks = newPasswordFocused || newPasswordValue.length > 0;

  // The Tabs navigator has no Stack to pop; route explicitly to Perfil.
  const handleBack = useCallback(() => {
    if (isDirty) {
      setDiscardModalVisible(true);
    } else {
      router.push('/(tabs)/perfil');
    }
  }, [router, isDirty]);

  useAndroidBackHandler(handleBack);

  const handleDiscardConfirm = () => {
    setDiscardModalVisible(false);
    router.push('/(tabs)/perfil');
  };

  const handleKeepEditing = () => {
    setDiscardModalVisible(false);
  };

  const handleSuccessClose = () => {
    setSuccessModalVisible(false);
    router.push('/(tabs)/perfil');
  };

  const onSubmit = async (data: ChangePasswordFormData) => {
    await new Promise((resolve) => setTimeout(resolve, SUBMIT_LATENCY_MS));

    if (data.currentPassword !== getMockPassword()) {
      setError('currentPassword', {
        type: 'manual',
        message: 'cambiarContrasena.errors.currentIncorrect',
      });
      return;
    }

    setMockPassword(data.newPassword);
    setSuccessModalVisible(true);
  };

  const handleSavePress = () => {
    void handleSubmit(onSubmit)();
  };

  // Schema messages are i18n keys. Only known keys map to a localized
  // string; unknown keys (e.g. Zod's default policy messages on
  // newPassword) return undefined so the live PasswordStrengthChecks
  // remain the single source of policy feedback.
  const resolveError = (key: string | undefined): string | undefined => {
    switch (key) {
      case 'cambiarContrasena.errors.currentRequired':
        return t('errors.currentRequired');
      case 'cambiarContrasena.errors.currentIncorrect':
        return t('errors.currentIncorrect');
      case 'cambiarContrasena.errors.confirmRequired':
        return t('errors.confirmRequired');
      case 'cambiarContrasena.errors.confirmMismatch':
        return t('errors.confirmMismatch');
      case 'cambiarContrasena.errors.sameAsCurrent':
        return t('errors.sameAsCurrent');
      default:
        return undefined;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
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
        <Pressable
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.notifications')}
          style={styles.iconButton}
        >
          <Bell size={24} color={theme.colors.icon.default} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('title')}</Text>
            <Text style={styles.subtitle}>{t('subtitle')}</Text>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="currentPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <PasswordField
                  label={t('fields.current')}
                  placeholder={t('fields.currentPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={resolveError(errors.currentPassword?.message)}
                  textContentType="password"
                />
              )}
            />

            <View style={styles.newPasswordBlock}>
              <Controller
                control={control}
                name="newPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <PasswordField
                    label={t('fields.new')}
                    placeholder={t('fields.newPlaceholder')}
                    value={value}
                    onChangeText={onChange}
                    onBlur={() => {
                      onBlur();
                      setNewPasswordFocused(false);
                    }}
                    onFocus={() => setNewPasswordFocused(true)}
                    error={resolveError(errors.newPassword?.message)}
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
                  label={t('fields.confirm')}
                  placeholder={t('fields.confirmPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={resolveError(errors.confirmPassword?.message)}
                  textContentType="newPassword"
                />
              )}
            />
          </View>

          <PrimaryButton
            label={t('actions.save')}
            onPress={handleSavePress}
            loading={isSubmitting}
            disabled={!isValid || isSubmitting}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={discardModalVisible}
        onClose={handleKeepEditing}
        title={t('discardModal.title')}
        message={t('discardModal.message')}
        primaryAction={{
          label: t('discardModal.discard'),
          onPress: handleDiscardConfirm,
          variant: 'danger',
        }}
        secondaryAction={{
          label: t('discardModal.keepEditing'),
          onPress: handleKeepEditing,
        }}
      />

      <SuccessModal
        visible={successModalVisible}
        title={t('successModal.title')}
        message={t('successModal.message')}
        buttonLabel={t('successModal.ok')}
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
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[5],
    },
    titleSection: { gap: theme.spacing[1] },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    form: { gap: theme.spacing[4] },
    newPasswordBlock: { gap: theme.spacing[2] },
  });
}
