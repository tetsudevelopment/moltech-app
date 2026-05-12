import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell, CreditCard, Trash2 } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { PaymentCardDisplay } from '@/components/feature/PaymentCardDisplay';
import { TextField } from '@/components/forms/TextField';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SuccessModal } from '@/components/ui/SuccessModal';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { usePaymentsStore } from '@/stores/payments.store';

import type { Theme } from '@/theme';

const SAVE_LATENCY_MS = 500;

interface EditCardForm {
  alias: string;
  isDefault: boolean;
}

export default function EditarTarjetaScreen() {
  const router = useRouter();
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();

  if (typeof cardId !== 'string') {
    return <NotFoundView onBack={() => router.push('/(tabs)/pagos')} />;
  }

  // Bottom Tabs preserva la pantalla montada; sin remount, useForm
  // retiene defaultValues del cardId anterior. key={cardId} fuerza
  // estado limpio al cambiar de tarjeta.
  return <EditarTarjetaContent key={cardId} cardId={cardId} />;
}

function EditarTarjetaContent({ cardId }: { cardId: string }) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('editarTarjeta');
  const router = useRouter();

  const card = usePaymentsStore((state) => state.getCardById(cardId));
  const updateCard = usePaymentsStore((state) => state.updateCard);
  const deleteCard = usePaymentsStore((state) => state.deleteCard);
  const setDefaultCard = usePaymentsStore((state) => state.setDefaultCard);

  const [discardModalVisible, setDiscardModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const resolver = useMemo(() => {
    const schema = z.object({
      alias: z.string().max(50, t('errors.aliasTooLong')),
      isDefault: z.boolean(),
    });
    return zodResolver(schema);
  }, [t]);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting, isDirty, errors },
  } = useForm<EditCardForm>({
    resolver,
    mode: 'onChange',
    defaultValues: {
      alias: card?.alias ?? '',
      isDefault: card?.esPredeterminada ?? false,
    },
  });

  const handleBack = useCallback(() => {
    if (isDirty) {
      setDiscardModalVisible(true);
    } else {
      router.push('/(tabs)/pagos');
    }
  }, [isDirty, router]);

  useAndroidBackHandler(handleBack);

  if (!card) {
    return <NotFoundView onBack={() => router.push('/(tabs)/pagos')} />;
  }

  const handleDiscardConfirm = () => {
    setDiscardModalVisible(false);
    router.push('/(tabs)/pagos');
  };

  const handleKeepEditing = () => {
    setDiscardModalVisible(false);
  };

  const handleDeletePress = () => {
    setDeleteModalVisible(true);
  };

  const handleDeleteConfirm = () => {
    setDeleteModalVisible(false);
    deleteCard(card.id);
    router.push('/(tabs)/pagos');
  };

  const handleDeleteCancel = () => {
    setDeleteModalVisible(false);
  };

  const onSubmit = async (data: EditCardForm) => {
    await new Promise((resolve) => setTimeout(resolve, SAVE_LATENCY_MS));

    // Alias is always saved; trim so an alias of only spaces does not
    // leak into the rendered list. Empty string clears the alias.
    const trimmedAlias = data.alias.trim();
    updateCard(card.id, { alias: trimmedAlias.length === 0 ? undefined : trimmedAlias });

    // Default toggle drives setDefaultCard to enforce mutual exclusion
    // at the store layer. Toggling off the only default is a valid
    // "no default" state per product spec.
    if (data.isDefault && !card.esPredeterminada) {
      setDefaultCard(card.id);
    } else if (!data.isDefault && card.esPredeterminada) {
      setDefaultCard(null);
    }

    setSuccessModalVisible(true);
  };

  const handleSavePress = () => {
    void handleSubmit(onSubmit)();
  };

  const handleSuccessClose = () => {
    setSuccessModalVisible(false);
    router.push('/(tabs)/pagos');
  };

  const aliasError = errors.alias?.message;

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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('title')}</Text>
            <Text style={styles.subtitle}>{t('subtitle')}</Text>
          </View>

          <PaymentCardDisplay card={card} variant="large" />

          <View style={styles.form}>
            <Controller
              control={control}
              name="alias"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.aliasBlock}>
                  <TextField
                    label={t('fields.aliasLabel')}
                    placeholder={t('fields.aliasPlaceholder')}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={aliasError}
                    autoCapitalize="sentences"
                    maxLength={50}
                  />
                  {!aliasError ? (
                    <Text style={styles.aliasHint}>{t('fields.aliasHint')}</Text>
                  ) : null}
                </View>
              )}
            />

            <Controller
              control={control}
              name="isDefault"
              render={({ field: { onChange, value } }) => (
                <View style={styles.toggleRow}>
                  <View style={styles.toggleTextBlock}>
                    <Text style={styles.toggleLabel}>{t('fields.defaultToggleLabel')}</Text>
                    {card.esPredeterminada ? (
                      <Text style={styles.toggleHint}>{t('fields.defaultToggleHint')}</Text>
                    ) : null}
                  </View>
                  <Switch
                    value={value}
                    onValueChange={onChange}
                    trackColor={{
                      false: theme.colors.border.default,
                      true: theme.colors.bg.brand,
                    }}
                    thumbColor={theme.colors.text.inverse}
                  />
                </View>
              )}
            />
          </View>

          <PrimaryButton
            label={t('actions.save')}
            onPress={handleSavePress}
            loading={isSubmitting}
            disabled={!isDirty || isSubmitting}
          />

          <View style={styles.deleteSection}>
            <View style={styles.deleteDivider} />
            <Pressable
              onPress={handleDeletePress}
              accessibilityRole="button"
              accessibilityLabel={t('actions.delete')}
              style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
            >
              <Trash2 size={20} color={theme.colors.status.error} />
              <Text style={styles.deleteButtonText}>{t('actions.delete')}</Text>
            </Pressable>
          </View>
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

      <Modal
        visible={deleteModalVisible}
        onClose={handleDeleteCancel}
        title={t('deleteModal.title')}
        message={t('deleteModal.message')}
        primaryAction={{
          label: t('deleteModal.confirm'),
          onPress: handleDeleteConfirm,
          variant: 'danger',
        }}
        secondaryAction={{
          label: t('deleteModal.cancel'),
          onPress: handleDeleteCancel,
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

function NotFoundView({ onBack }: { onBack: () => void }) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('editarTarjeta');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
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

      <View style={styles.notFoundContainer}>
        <CreditCard size={64} color={theme.colors.icon.muted} strokeWidth={1.5} />
        <Text style={styles.notFoundTitle}>{t('notFound.title')}</Text>
        <Text style={styles.notFoundMessage}>{t('notFound.description')}</Text>
        <PrimaryButton label={t('notFound.back')} onPress={onBack} />
      </View>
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
    aliasBlock: { gap: theme.spacing[1] },
    aliasHint: {
      ...theme.typography.body.sm,
      color: theme.colors.text.muted,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing[3],
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
    },
    toggleTextBlock: { flex: 1, gap: 2 },
    toggleLabel: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    toggleHint: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    deleteSection: { gap: theme.spacing[4] },
    deleteDivider: {
      height: 1,
      backgroundColor: theme.colors.border.default,
    },
    deleteButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.error,
      backgroundColor: theme.colors.bg.surface,
    },
    deleteButtonPressed: { opacity: 0.7 },
    deleteButtonText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.error,
    },
    notFoundContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[3],
    },
    notFoundTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
      marginTop: theme.spacing[3],
    },
    notFoundMessage: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      marginBottom: theme.spacing[3],
    },
  });
}
