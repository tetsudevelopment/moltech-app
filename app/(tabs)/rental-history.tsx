import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

const PAGE_SIZE = 5;
const LOAD_MORE_LATENCY_MS = 500;

export default function RentalHistoryScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('rentalHistory');
  const { t: tCommon } = useTranslation('common');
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

  // Pagination: render only the first `visibleCount` rentals from the
  // merged list. Tap "Cargar más" appends another PAGE_SIZE chunk after
  // a brief simulated latency (so the spinner is visible — better
  // perceived feedback than instant snap).
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cancel any pending load-more if the screen unmounts mid-delay,
  // otherwise the setState fires on an unmounted tree.
  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current !== null) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  // The Tabs navigator keeps screens mounted between tab switches, so
  // useState(PAGE_SIZE) only runs once per session. Without this reset
  // the user comes back to whatever scroll-equivalent depth they left
  // (e.g. visibleCount=15 from a previous visit). Treat each focus as
  // a fresh entry: snap back to page 1 and clear any in-flight loader.
  useFocusEffect(
    useCallback(() => {
      setVisibleCount(PAGE_SIZE);
      setIsLoadingMore(false);
      if (loadMoreTimeoutRef.current !== null) {
        clearTimeout(loadMoreTimeoutRef.current);
        loadMoreTimeoutRef.current = null;
      }
    }, []),
  );

  const visibleRentals = useMemo(() => rentals.slice(0, visibleCount), [rentals, visibleCount]);
  const canLoadMore = visibleCount < rentals.length;

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore || !canLoadMore) return;
    setIsLoadingMore(true);
    loadMoreTimeoutRef.current = setTimeout(() => {
      setVisibleCount((current) => Math.min(current + PAGE_SIZE, rentals.length));
      setIsLoadingMore(false);
      loadMoreTimeoutRef.current = null;
    }, LOAD_MORE_LATENCY_MS);
  }, [isLoadingMore, canLoadMore, rentals.length]);

  const handleInfoPress = useCallback(() => {
    Alert.alert(t('totalConsumed.infoTitle'), t('totalConsumed.infoMessage'), [
      { text: tCommon('ok'), style: 'default' },
    ]);
  }, [t, tCommon]);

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

        <TotalConsumedCard total={totalConsumed} onIconPress={handleInfoPress} />

        <View style={styles.list}>
          {visibleRentals.map((rental) => (
            <RentalListItem
              key={rental.id}
              rental={rental}
              onPress={() => handleRentalPress(rental.id)}
            />
          ))}
        </View>

        {canLoadMore ? (
          <Pressable
            onPress={handleLoadMore}
            disabled={isLoadingMore}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoadingMore, busy: isLoadingMore }}
            style={({ pressed }) => [
              styles.loadMoreBtn,
              pressed && !isLoadingMore && styles.loadMoreBtnPressed,
            ]}
          >
            {isLoadingMore ? (
              <ActivityIndicator color={theme.colors.text.primary} />
            ) : (
              <Text style={styles.loadMoreText}>{t('loadMore')}</Text>
            )}
          </Pressable>
        ) : null}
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
