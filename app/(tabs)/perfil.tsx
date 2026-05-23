import { useRouter } from 'expo-router';
import {
  ContactRound,
  CreditCard,
  FileText,
  HelpCircle,
  History,
  LogOut,
  RefreshCw,
  Shield,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NotificationBellButton } from '@/components/feature/NotificationBellButton';
import { ProfileMenuItem } from '@/components/feature/ProfileMenuItem';
import { Avatar } from '@/components/ui/Avatar';
import { LoadingOverlay } from '@/components/ui/LoadingOverlay';
import { Modal } from '@/components/ui/Modal';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { useCurrentUser, useLogout } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

// Hardcoded stats — these come from the /me/stats endpoint when the
// backend is wired. Kept inline to avoid promoting placeholder values
// to the data layer.
const HARDCODED_PROFILE = {
  telefono: '+57 300 123 4567',
  alquileresTotales: 12,
  calificacion: 4.8,
};

function getInitials(nombres: string, apellidos: string): string {
  const firstInitial = nombres.trim().charAt(0).toUpperCase();
  const lastInitial = apellidos.trim().charAt(0).toUpperCase();
  return `${firstInitial}${lastInitial}`;
}

export default function PerfilScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('perfil');

  const router = useRouter();
  const user = useCurrentUser();
  const logout = useLogout();

  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Usuario';
  const initials = user ? getInitials(user.firstName, user.lastName) : '??';
  const email = user?.email ?? '';

  const handleLogoutConfirm = () => {
    // Close the confirmation modal immediately and let the LoadingOverlay
    // take over while the mutation runs. The overlay swallows touches +
    // hardware back so the user cannot interrupt mid-flight.
    setLogoutModalVisible(false);
    logout.mutate();
  };

  const navigateToPagos = () => {
    router.push('/(tabs)/pagos');
  };

  return (
    <>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <View style={styles.headerSide}>
            <NotificationBellButton />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.avatarSection}>
            <Avatar
              initials={initials}
              size={100}
              showEditButton
              onEditPress={() => router.push('/(tabs)/editar-perfil')}
            />
            <Text style={styles.fullName}>{fullName}</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderIcon}>
                <ContactRound size={18} color={theme.colors.text.inverse} />
              </View>
              <Text style={styles.cardHeaderTitle}>{t('contactInfo.title')}</Text>
            </View>

            <View style={styles.cardField}>
              <Text style={styles.cardFieldLabel}>{t('contactInfo.email')}</Text>
              <Text style={styles.cardFieldValue}>{email}</Text>
            </View>

            <View style={styles.cardField}>
              <Text style={styles.cardFieldLabel}>{t('contactInfo.phone')}</Text>
              <Text style={styles.cardFieldValue}>{HARDCODED_PROFILE.telefono}</Text>
            </View>
          </View>

          <View style={[styles.card, styles.cardWithSideBorder]}>
            <View style={styles.cardHeaderRow}>
              <Shield size={20} color={theme.colors.icon.default} />
              <Text style={styles.cardHeaderTitleDark}>{t('security.title')}</Text>
            </View>

            <PrimaryButton
              label={t('security.changePassword')}
              onPress={() => router.push('/(tabs)/cambiar-contrasena')}
              leftIcon={<RefreshCw size={18} color={theme.colors.text.inverse} strokeWidth={2.5} />}
            />
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{HARDCODED_PROFILE.alquileresTotales}</Text>
              <Text style={styles.statLabel}>{t('stats.totalRentals')}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{HARDCODED_PROFILE.calificacion.toFixed(1)}</Text>
              <Text style={styles.statLabel}>{t('stats.rating')}</Text>
            </View>
          </View>

          <View style={styles.menuCard}>
            <ProfileMenuItem
              icon={<History size={20} color={theme.colors.icon.default} />}
              label={t('menu.rentalHistory')}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/rental-history',
                  params: { from: 'perfil' },
                })
              }
            />
            <ProfileMenuItem
              icon={<CreditCard size={20} color={theme.colors.icon.default} />}
              label={t('menu.paymentMethods')}
              onPress={navigateToPagos}
            />
            <ProfileMenuItem
              icon={<HelpCircle size={20} color={theme.colors.icon.default} />}
              label={t('menu.support')}
              onPress={() => router.push('/(tabs)/soporte-tecnico')}
            />
            <ProfileMenuItem
              icon={<FileText size={20} color={theme.colors.icon.default} />}
              label={t('menu.privacyPolicy')}
              onPress={() => router.push('/politica-privacidad')}
            />
            <ProfileMenuItem
              icon={<LogOut size={20} color={theme.colors.text.brand} />}
              label={t('menu.logout')}
              onPress={() => setLogoutModalVisible(true)}
              destructive
              showChevron={false}
              isLast
            />
          </View>
        </ScrollView>

        <Modal
          visible={logoutModalVisible}
          onClose={() => setLogoutModalVisible(false)}
          title={t('logoutConfirm.title')}
          message={t('logoutConfirm.message')}
          primaryAction={{
            label: t('logoutConfirm.confirm'),
            onPress: handleLogoutConfirm,
            variant: 'danger',
          }}
          secondaryAction={{
            label: t('logoutConfirm.cancel'),
            onPress: () => setLogoutModalVisible(false),
          }}
        />
      </SafeAreaView>
      <LoadingOverlay visible={logout.isPending} message={t('logoutConfirm.confirmLoading')} />
    </>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    headerSide: {
      width: 40,
      alignItems: 'flex-end',
    },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[4],
    },
    avatarSection: {
      alignItems: 'center',
      gap: theme.spacing[3],
      paddingVertical: theme.spacing[2],
    },
    fullName: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    cardWithSideBorder: {
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.bg.brand,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    cardHeaderIcon: {
      width: 32,
      height: 32,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardHeaderTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
      letterSpacing: 0.5,
    },
    cardHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    cardHeaderTitleDark: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      letterSpacing: 0.5,
    },
    cardField: {
      gap: theme.spacing[1],
    },
    cardFieldLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    cardFieldValue: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    statsRow: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      alignItems: 'center',
      gap: theme.spacing[1],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    statValue: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.brand,
    },
    statLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
      textAlign: 'center',
    },
    menuCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      overflow: 'hidden',
    },
  });
}
