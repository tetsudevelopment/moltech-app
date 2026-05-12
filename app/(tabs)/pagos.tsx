import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pencil, ShieldCheck, Star, Trash2, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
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

import { NotificationBellButton } from '@/components/feature/NotificationBellButton';
import { PaymentCardDisplay } from '@/components/feature/PaymentCardDisplay';
import { CreditCardField } from '@/components/forms/CreditCardField';
import { ExpiryField } from '@/components/forms/ExpiryField';
import { TextField } from '@/components/forms/TextField';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { usePaymentsStore } from '@/stores/payments.store';
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  isValidExpiry,
  isValidLuhn,
} from '@/utils/card-validation';

import type { CardBrand, PaymentMethod } from '@/data/payment-methods';
import type { Theme } from '@/theme';

interface AddCardForm {
  titular: string;
  numero: string;
  expiry: string;
  cvv: string;
}

const BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'VISA',
  mastercard: 'Mastercard',
  amex: 'AMEX',
  diners: 'Diners',
  otro: 'Tarjeta',
};

export default function PagosScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('pagos');

  const router = useRouter();
  const params = useLocalSearchParams<{
    scannedTitular?: string;
    scannedNumero?: string;
    scannedExpiry?: string;
  }>();

  const cards = usePaymentsStore((state) => state.cards);
  const addCard = usePaymentsStore((state) => state.addCard);
  const setDefaultCard = usePaymentsStore((state) => state.setDefaultCard);
  const deleteCard = usePaymentsStore((state) => state.deleteCard);

  const [actionsModalVisible, setActionsModalVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState<PaymentMethod | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [lastAddedCard, setLastAddedCard] = useState<PaymentMethod | null>(null);

  const schema = z.object({
    titular: z
      .string()
      .min(1, t('addCard.fields.titular.errorRequired'))
      .min(3, t('addCard.fields.titular.errorMinLength')),
    numero: z
      .string()
      .min(1, t('addCard.fields.numero.errorRequired'))
      .refine((val) => isValidLuhn(val), t('addCard.fields.numero.errorLuhn')),
    expiry: z
      .string()
      .min(1, t('addCard.fields.expiry.errorRequired'))
      .regex(/^\d{2}\/\d{2}$/, t('addCard.fields.expiry.errorFormat'))
      .refine((val) => {
        const [mmStr, aaStr] = val.split('/');
        const mm = parseInt(mmStr ?? '0', 10);
        const aa = parseInt(aaStr ?? '0', 10);
        return isValidExpiry(mm, aa);
      }, t('addCard.fields.expiry.errorExpired')),
    cvv: z
      .string()
      .min(1, t('addCard.fields.cvv.errorRequired'))
      .regex(/^\d{3,4}$/, t('addCard.fields.cvv.errorFormat')),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddCardForm>({
    resolver: zodResolver(schema),
    defaultValues: { titular: '', numero: '', expiry: '', cvv: '' },
    mode: 'onBlur',
  });

  useEffect(() => {
    if (
      params.scannedTitular === undefined &&
      params.scannedNumero === undefined &&
      params.scannedExpiry === undefined
    ) {
      return;
    }
    reset({
      titular: params.scannedTitular ?? '',
      numero: params.scannedNumero ? formatCardNumber(params.scannedNumero) : '',
      expiry: params.scannedExpiry ? formatExpiry(params.scannedExpiry) : '',
      cvv: '',
    });
    // Clear params from URL so the effect doesn't re-fire on next render.
    router.setParams({
      scannedTitular: undefined,
      scannedNumero: undefined,
      scannedExpiry: undefined,
    });
  }, [params.scannedNumero, params.scannedTitular, params.scannedExpiry, reset, router]);

  const defaultCard = cards.find((c) => c.esPredeterminada) ?? cards[0] ?? null;
  const otherCards = cards.filter((c) => c.id !== defaultCard?.id);

  const onSubmit = (data: AddCardForm) => {
    const digits = data.numero.replace(/\s/g, '');
    const last4 = digits.slice(-4);
    const brand = detectCardBrand(digits);
    const [mmStr, aaStr] = data.expiry.split('/');
    const mm = parseInt(mmStr ?? '0', 10);
    const aa = parseInt(aaStr ?? '0', 10);

    const newCard: PaymentMethod = {
      id: `card-${Date.now()}`,
      titular: data.titular,
      marca: brand,
      ultimosDigitos: last4,
      mesVencimiento: mm,
      anioVencimiento: aa,
      esPredeterminada: false,
      tokenPasarela: `mock_tok_${brand}_${last4}_${Date.now()}`,
    };

    addCard(newCard);
    setLastAddedCard(newCard);
    setSuccessModalVisible(true);
    reset();
  };

  const handleSubmitPress = () => {
    void handleSubmit(onSubmit)();
  };

  const handleCardPress = (card: PaymentMethod) => {
    setSelectedCard(card);
    setActionsModalVisible(true);
  };

  const handleSetDefault = () => {
    if (selectedCard === null) return;
    setDefaultCard(selectedCard.id);
    setActionsModalVisible(false);
    setSelectedCard(null);
  };

  const handleDelete = () => {
    setActionsModalVisible(false);
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (selectedCard === null) return;
    deleteCard(selectedCard.id);
    setDeleteModalVisible(false);
    setSelectedCard(null);
  };

  const handleEditDefaultCard = () => {
    if (defaultCard === null) return;
    router.push({
      pathname: '/(tabs)/editar-tarjeta',
      params: { cardId: defaultCard.id },
    });
  };

  const handleEditFromActions = () => {
    if (selectedCard === null) return;
    const { id } = selectedCard;
    setActionsModalVisible(false);
    setSelectedCard(null);
    router.push({ pathname: '/(tabs)/editar-tarjeta', params: { cardId: id } });
  };

  // Modal title: prefer alias when present so the user knows which
  // card the actions apply to ("Tarjeta del BBVA" vs "VISA •••• 1234").
  const actionsModalTitle =
    selectedCard === null
      ? t('cardActions.title')
      : selectedCard.alias !== undefined && selectedCard.alias.length > 0
        ? selectedCard.alias
        : `${BRAND_LABELS[selectedCard.marca]} •••• ${selectedCard.ultimosDigitos}`;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <MoltechLogo width={150} height={50} />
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

          {defaultCard !== null ? (
            <PaymentCardDisplay
              card={defaultCard}
              variant="large"
              onEditPress={handleEditDefaultCard}
            />
          ) : null}

          {otherCards.map((card) => (
            <PaymentCardDisplay
              key={card.id}
              card={card}
              variant="compact"
              onPress={() => handleCardPress(card)}
            />
          ))}

          <View style={styles.addCardSection}>
            <Text style={styles.addCardTitle}>{t('addCard.title')}</Text>

            <Controller
              control={control}
              name="titular"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  ref={ref}
                  label={t('addCard.fields.titular.label')}
                  placeholder={t('addCard.fields.titular.placeholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.titular?.message}
                  autoCapitalize="words"
                />
              )}
            />

            <Controller
              control={control}
              name="numero"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <CreditCardField
                  ref={ref}
                  label={t('addCard.fields.numero.label')}
                  placeholder={t('addCard.fields.numero.placeholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.numero?.message}
                  onScanPress={() => router.push('/scan-card')}
                />
              )}
            />

            <View style={styles.row}>
              <View style={styles.col}>
                <Controller
                  control={control}
                  name="expiry"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <ExpiryField
                      ref={ref}
                      label={t('addCard.fields.expiry.label')}
                      placeholder={t('addCard.fields.expiry.placeholder')}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.expiry?.message}
                    />
                  )}
                />
              </View>
              <View style={styles.col}>
                <Controller
                  control={control}
                  name="cvv"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <TextField
                      ref={ref}
                      label={t('addCard.fields.cvv.label')}
                      placeholder={t('addCard.fields.cvv.placeholder')}
                      value={value}
                      onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 4))}
                      onBlur={onBlur}
                      error={errors.cvv?.message}
                      keyboardType="number-pad"
                      secureTextEntry
                    />
                  )}
                />
              </View>
            </View>

            <PrimaryButton
              label={t('addCard.submit')}
              onPress={handleSubmitPress}
              leftIcon={<Text style={styles.plusIcon}>+</Text>}
            />
          </View>

          <View style={styles.securityFooter}>
            <ShieldCheck size={16} color={theme.colors.text.secondary} />
            <Text style={styles.securityText}>{t('footer')}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={actionsModalVisible}
        onClose={() => {
          setActionsModalVisible(false);
          setSelectedCard(null);
        }}
        title={actionsModalTitle}
      >
        <View style={styles.actionsList}>
          <Pressable
            onPress={handleEditFromActions}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionItem, pressed && styles.actionItemPressed]}
          >
            <Pencil size={20} color={theme.colors.icon.default} />
            <Text style={styles.actionItemText}>{t('cardActions.edit')}</Text>
          </Pressable>

          {selectedCard !== null && !selectedCard.esPredeterminada ? (
            <Pressable
              onPress={handleSetDefault}
              accessibilityRole="button"
              style={({ pressed }) => [styles.actionItem, pressed && styles.actionItemPressed]}
            >
              <Star size={20} color={theme.colors.text.brand} />
              <Text style={styles.actionItemText}>{t('cardActions.setDefault')}</Text>
            </Pressable>
          ) : null}

          <Pressable
            onPress={handleDelete}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionItem, pressed && styles.actionItemPressed]}
          >
            <Trash2 size={20} color={theme.colors.status.error} />
            <Text style={[styles.actionItemText, styles.actionItemDestructive]}>
              {t('cardActions.delete')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setActionsModalVisible(false);
              setSelectedCard(null);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionItem, pressed && styles.actionItemPressed]}
          >
            <X size={20} color={theme.colors.icon.default} />
            <Text style={styles.actionItemText}>{t('cardActions.cancel')}</Text>
          </Pressable>
        </View>
      </Modal>

      <Modal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setSelectedCard(null);
        }}
        title={t('deleteConfirm.title')}
        message={t('deleteConfirm.message', { last4: selectedCard?.ultimosDigitos ?? '' })}
        primaryAction={{
          label: t('deleteConfirm.confirm'),
          onPress: confirmDelete,
          variant: 'danger',
        }}
        secondaryAction={{
          label: t('deleteConfirm.cancel'),
          onPress: () => {
            setDeleteModalVisible(false);
            setSelectedCard(null);
          },
        }}
      />

      <Modal
        visible={successModalVisible}
        onClose={() => {
          setSuccessModalVisible(false);
          setLastAddedCard(null);
        }}
        title={t('addedSuccess.title')}
        message={t('addedSuccess.message', {
          brand: lastAddedCard ? BRAND_LABELS[lastAddedCard.marca] : '',
          last4: lastAddedCard?.ultimosDigitos ?? '',
        })}
        primaryAction={{
          label: t('addedSuccess.ok'),
          onPress: () => {
            setSuccessModalVisible(false);
            setLastAddedCard(null);
          },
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
    headerSide: { width: 40, alignItems: 'flex-end' },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[4],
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
    addCardSection: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    addCardTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[1],
    },
    row: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    col: { flex: 1 },
    plusIcon: {
      ...theme.typography.heading.md,
      color: theme.colors.text.inverse,
    },
    securityFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
    },
    securityText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    actionsList: { gap: theme.spacing[1] },
    actionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      paddingHorizontal: theme.spacing[2],
      borderRadius: theme.radii.md,
    },
    actionItemPressed: { backgroundColor: theme.colors.bg.canvas },
    actionItemText: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    actionItemDestructive: {
      color: theme.colors.status.error,
    },
  });
}
