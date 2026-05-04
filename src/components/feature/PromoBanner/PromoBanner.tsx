import { X, Zap } from 'lucide-react-native';
import { Trans, useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface PromoBannerProps {
  visible: boolean;
  onClose: () => void;
}

const ICON_BG_SIZE = 56;

export function PromoBanner({ visible, onClose }: PromoBannerProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('escanear');

  if (!visible) return null;

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Zap size={28} color={theme.colors.text.inverse} fill={theme.colors.text.inverse} />
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.label}>¡{t('promo.label')}!</Text>
          <Text style={styles.now}>{t('promo.now')}</Text>
        </View>
        <Text style={styles.description}>
          <Trans
            ns="escanear"
            i18nKey="promo.description"
            components={{ bold: <Text style={styles.descriptionBold} /> }}
          />
        </Text>
      </View>

      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t('promo.close')}
        hitSlop={12}
        style={styles.closeButton}
      >
        <X size={20} color={theme.colors.icon.default} />
      </Pressable>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[3],
      marginHorizontal: theme.spacing[4],
      marginTop: theme.spacing[3],
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    iconContainer: {
      width: ICON_BG_SIZE,
      height: ICON_BG_SIZE,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: { flex: 1, gap: theme.spacing[1] },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    label: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    now: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 1,
    },
    description: {
      ...theme.typography.body.sm,
      color: theme.colors.text.primary,
    },
    descriptionBold: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    closeButton: {
      padding: theme.spacing[1],
    },
  });
}
