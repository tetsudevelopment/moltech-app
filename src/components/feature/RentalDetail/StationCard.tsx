import { ExternalLink, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface StationCardProps {
  title: string;
  name: string;
  address: string;
  viewOnMapLabel: string;
  onViewOnMap: () => void;
}

export function StationCard({
  title,
  name,
  address,
  viewOnMapLabel,
  onViewOnMap,
}: StationCardProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.row}>
        <View style={styles.iconBox}>
          <MapPin size={20} color={theme.colors.icon.brand} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{name}</Text>
          {address.length > 0 ? <Text style={styles.address}>{address}</Text> : null}
        </View>
      </View>
      <Pressable
        onPress={onViewOnMap}
        accessibilityRole="link"
        accessibilityLabel={viewOnMapLabel}
        style={({ pressed }) => [styles.linkButton, pressed && styles.linkButtonPressed]}
      >
        <ExternalLink size={16} color={theme.colors.text.brand} />
        <Text style={styles.linkText}>{viewOnMapLabel}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
    },
    title: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    info: {
      flex: 1,
      gap: 2,
    },
    name: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    address: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    linkButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
      alignSelf: 'flex-start',
      paddingVertical: theme.spacing[1],
    },
    linkButtonPressed: {
      opacity: 0.7,
    },
    linkText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
  });
}
