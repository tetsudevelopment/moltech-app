import { zodResolver } from '@hookform/resolvers/zod';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, Camera, IdCard, Lock, Mail } from 'lucide-react-native';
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

import { NotificationBellButton } from '@/components/feature/NotificationBellButton';
import { PhoneField } from '@/components/forms/PhoneField';
import { TextField } from '@/components/forms/TextField';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { useCurrentUser } from '@/queries/auth.queries';
import { profileSchema, type ProfileFormValues } from '@/validators/profile.schema';

import type { Theme } from '@/theme';

const GENDER_OPTIONS: ProfileFormValues['gender'][] = [
  'male',
  'female',
  'other',
  'prefer_not_to_say',
];

// i18n keys for the gender chips remain in Spanish (genero.masculino, etc.),
// so map the new English enum values back to the legacy locale keys. The
// literal return type keeps the t() call typed against the i18n key union.
const GENDER_TO_LOCALE_KEY = {
  male: 'genero.masculino',
  female: 'genero.femenino',
  other: 'genero.otro',
  prefer_not_to_say: 'genero.prefiero_no_decir',
} as const satisfies Record<ProfileFormValues['gender'], string>;

function getInitials(firstName: string, lastName: string): string {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || '??';
}

export default function EditarPerfilScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('editarPerfil');
  const router = useRouter();

  const user = useCurrentUser();

  const [discardModalVisible, setDiscardModalVisible] = useState(false);
  const [savedModalVisible, setSavedModalVisible] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
      birthDate: user?.birthDate ?? '',
      gender: user?.gender ?? 'prefer_not_to_say',
    },
  });

  useFocusEffect(
    useCallback(() => {
      reset({
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
        phone: user?.phone ?? '',
        birthDate: user?.birthDate ?? '',
        gender: user?.gender ?? 'prefer_not_to_say',
      });
    }, [user, reset]),
  );

  const handleBack = useCallback(() => {
    if (isDirty) {
      setDiscardModalVisible(true);
    } else {
      router.push('/(tabs)/perfil');
    }
  }, [router, isDirty]);

  useAndroidBackHandler(handleBack);

  const handleConfirmDiscard = () => {
    setDiscardModalVisible(false);
    router.push('/(tabs)/perfil');
  };

  const handleKeepEditing = () => {
    setDiscardModalVisible(false);
  };

  const onSubmit = (_values: ProfileFormValues) => {
    // In-memory only: nothing persisted. Just confirm and return to Perfil.
    setSavedModalVisible(true);
  };

  const handleSavePress = () => {
    void handleSubmit(onSubmit)();
  };

  const handleSavedConfirm = () => {
    setSavedModalVisible(false);
    router.push('/(tabs)/perfil');
  };

  const handleAvatarPress = () => {
    setAvatarModalVisible(true);
  };

  const initials = getInitials(user?.firstName ?? '', user?.lastName ?? '');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.back')}
          style={styles.headerSide}
        >
          <ArrowLeft size={24} color={theme.colors.icon.default} />
        </Pressable>
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        <View style={styles.headerSide}>
          <NotificationBellButton />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('title')}</Text>
            <Text style={styles.subtitle}>{t('subtitle')}</Text>
          </View>

          <View style={styles.avatarSection}>
            <Avatar initials={initials} size={96} />
            <Pressable
              onPress={handleAvatarPress}
              accessibilityRole="button"
              style={({ pressed }) => [styles.changePhotoBtn, pressed && styles.btnPressed]}
            >
              <Camera size={16} color={theme.colors.text.brand} />
              <Text style={styles.changePhotoText}>{t('avatar.changeButton')}</Text>
            </Pressable>
          </View>

          <View style={styles.fieldsSection}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label={t('fields.nombres')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.firstName?.message}
                  autoCapitalize="words"
                />
              )}
            />

            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label={t('fields.apellidos')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.lastName?.message}
                  autoCapitalize="words"
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <PhoneField
                  label={t('fields.telefono')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.phone?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="birthDate"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label={t('fields.fechaNacimiento')}
                  placeholder={t('fields.fechaPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.birthDate?.message}
                  keyboardType="numbers-and-punctuation"
                />
              )}
            />

            <View style={styles.generoBlock}>
              <Text style={styles.fieldLabel}>{t('fields.genero')}</Text>
              <Controller
                control={control}
                name="gender"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.generoGrid}>
                    {GENDER_OPTIONS.map((option) => {
                      const isSelected = option === value;
                      return (
                        <Pressable
                          key={option}
                          onPress={() => onChange(option)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          style={({ pressed }) => [
                            styles.generoChip,
                            isSelected && styles.generoChipSelected,
                            pressed && styles.btnPressed,
                          ]}
                        >
                          <Text
                            style={[styles.generoText, isSelected && styles.generoTextSelected]}
                          >
                            {t(GENDER_TO_LOCALE_KEY[option])}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              />
              {errors.gender ? <Text style={styles.errorText}>{errors.gender.message}</Text> : null}
            </View>
          </View>

          <View style={styles.lockedSection}>
            <View style={styles.lockedField}>
              <View style={styles.lockedHeader}>
                <Mail size={16} color={theme.colors.text.secondary} />
                <Text style={styles.lockedLabel}>{t('fields.email')}</Text>
                <Lock size={14} color={theme.colors.text.secondary} />
              </View>
              <Text style={styles.lockedValue}>{user?.email ?? ''}</Text>
              <Text style={styles.lockedHint}>{t('fields.emailLockedHint')}</Text>
            </View>

            <View style={styles.lockedField}>
              <View style={styles.lockedHeader}>
                <IdCard size={16} color={theme.colors.text.secondary} />
                <Text style={styles.lockedLabel}>{t('fields.documento')}</Text>
                <Lock size={14} color={theme.colors.text.secondary} />
              </View>
              <Text style={styles.lockedValue}>{user?.documentNumber ?? '—'}</Text>
              <Text style={styles.lockedHint}>{t('fields.documentoLockedHint')}</Text>
            </View>
          </View>

          <PrimaryButton label={t('actions.save')} onPress={handleSavePress} />
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={discardModalVisible}
        onClose={handleKeepEditing}
        title={t('discardModal.title')}
        message={t('discardModal.message')}
        primaryAction={{
          label: t('discardModal.discard'),
          onPress: handleConfirmDiscard,
          variant: 'danger',
        }}
        secondaryAction={{
          label: t('discardModal.keepEditing'),
          onPress: handleKeepEditing,
        }}
      />

      <Modal
        visible={savedModalVisible}
        onClose={handleSavedConfirm}
        title={t('savedModal.title')}
        message={t('savedModal.message')}
        primaryAction={{
          label: t('savedModal.ok'),
          onPress: handleSavedConfirm,
        }}
      />

      <Modal
        visible={avatarModalVisible}
        onClose={() => setAvatarModalVisible(false)}
        title={t('comingSoonAvatar.title')}
        message={t('comingSoonAvatar.message')}
        primaryAction={{
          label: t('comingSoonAvatar.ok'),
          onPress: () => setAvatarModalVisible(false),
        }}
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
    headerSide: { width: 40, alignItems: 'center' },
    logoBox: { flex: 1, alignItems: 'center' },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[5],
    },
    titleSection: {
      gap: theme.spacing[1],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    avatarSection: {
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    changePhotoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[1],
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    changePhotoText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    fieldsSection: {
      gap: theme.spacing[4],
    },
    fieldLabel: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[2],
    },
    generoBlock: {},
    generoGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing[2],
    },
    generoChip: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.radii.full,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      backgroundColor: theme.colors.bg.surface,
    },
    generoChipSelected: {
      borderColor: theme.colors.bg.brand,
      backgroundColor: theme.colors.bg.brand,
    },
    generoText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.primary,
    },
    generoTextSelected: {
      color: theme.colors.text.inverse,
    },
    errorText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.brand,
      marginTop: theme.spacing[1],
    },
    lockedSection: {
      gap: theme.spacing[3],
    },
    lockedField: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.md,
      padding: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      gap: theme.spacing[1],
    },
    lockedHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    lockedLabel: {
      flex: 1,
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    lockedValue: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    lockedHint: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    btnPressed: { opacity: 0.85 },
  });
}
