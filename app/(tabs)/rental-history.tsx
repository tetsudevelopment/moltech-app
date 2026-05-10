import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RentalListItem } from '@/components/feature/RentalListItem';
import { TotalConsumedCard } from '@/components/feature/TotalConsumedCard';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { useActiveRentalStore } from '@/stores/active-rental.store';
import { useRentalHistoryStore } from '@/stores/rental-history.store';
import { activeRentalToRental } from '@/utils/rental-adapter';

import type { Theme } from '@/theme';

export default function RentalHistoryScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('rentalHistory');
  const router = useRouter();

  const historyRentals = useRentalHistoryStore((s) => s.rentals);
  const activeRental = useActiveRentalStore((s) => s.rental);

  // Merge in render: the active rental (if any) is prepended to the
  // historical list. Each store stays a single source of truth for its
  // concept; the merge happens here so the rest of the screen treats
  // the list uniformly.
  const rentals = useMemo(() => {
    if (!activeRental) return historyRentals;
    return [activeRentalToRental(activeRental), ...historyRentals];
  }, [activeRental, historyRentals]);

  // 'from' tracks which tab originated the navigation (Inicio or Perfil)
  // so _layout.tsx can keep the right tab visually active across the
  // history → detail subtree. Defaults to 'perfil' when absent because
  // the screen historically lived under the Profile tab.
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromValue = from === 'inicio' ? 'inicio' : 'perfil';

  const totalConsumed = rentals
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + (r.total ?? 0), 0);

  const noOp = (): void => {
    /* placeholder until corresponding flow is built */
  };

  const handleRentalPress = (rentalId: string) => {
    router.push({
      pathname: '/(tabs)/rental-detail',
      params: { id: rentalId, from: fromValue },
    });
  };

  // Tabs navigator has no Stack to pop, so we explicitly route to the
  // origin tab carried by the `from` param. Defaults to Perfil because
  // historically rental-history was a Perfil sub-screen.
  const handleBack = useCallback(() => {
    router.push(fromValue === 'inicio' ? '/(tabs)' : '/(tabs)/perfil');
  }, [router, fromValue]);

  useAndroidBackHandler(handleBack);

  if (rentals.length === 0) {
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
          <View style={styles.iconButton} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>{t('empty.title')}</Text>
          <Text style={styles.emptyMessage}>{t('empty.message')}</Text>
        </View>
      </SafeAreaView>
    );
  }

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

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.subtitle}>{t('subtitle')}</Text>
        </View>

        <TotalConsumedCard total={totalConsumed} onIconPress={noOp} />

        <View style={styles.list}>
          {rentals.map((rental) => (
            <RentalListItem
              key={rental.id}
              rental={rental}
              onPress={() => handleRentalPress(rental.id)}
            />
          ))}
        </View>

        <Pressable
          onPress={noOp}
          accessibilityRole="button"
          style={({ pressed }) => [styles.loadMoreBtn, pressed && styles.loadMoreBtnPressed]}
        >
          <Text style={styles.loadMoreText}>{t('loadMore')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    iconButton: {
      width: 40,
      alignItems: 'center',
    },
    logoBox: {
      flex: 1,
      alignItems: 'center',
    },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[4],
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
    list: {
      gap: theme.spacing[3],
    },
    loadMoreBtn: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      alignItems: 'center',
      backgroundColor: theme.colors.bg.surface,
    },
    loadMoreBtnPressed: {
      backgroundColor: theme.colors.bg.canvas,
    },
    loadMoreText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingHorizontal: theme.spacing[5],
    },
    emptyTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    emptyMessage: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
