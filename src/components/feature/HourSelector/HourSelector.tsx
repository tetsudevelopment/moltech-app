import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface HourSelectorProps {
  value: number;
  onChange: (hours: number) => void;
  options?: readonly number[] | undefined;
}

const DEFAULT_OPTIONS = [1, 2, 3, 4, 6, 8, 10, 12] as const;

export function HourSelector({ value, onChange, options = DEFAULT_OPTIONS }: HourSelectorProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('configurarAlquiler');

  return (
    <View style={styles.grid}>
      {options.map((hours) => {
        const isSelected = hours === value;
        return (
          <Pressable
            key={hours}
            onPress={() => onChange(hours)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.cell,
              isSelected && styles.cellSelected,
              pressed && styles.cellPressed,
            ]}
          >
            <Text style={[styles.number, isSelected && styles.numberSelected]}>{hours}</Text>
            <Text style={[styles.suffix, isSelected && styles.suffixSelected]}>
              {t('duration.hourSuffix')}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing[3],
    },
    cell: {
      width: '22%',
      aspectRatio: 1,
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing[3],
    },
    cellSelected: {
      borderColor: theme.colors.bg.brand,
      borderWidth: 2,
    },
    cellPressed: {
      opacity: 0.7,
    },
    number: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    numberSelected: {
      color: theme.colors.text.brand,
    },
    suffix: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    suffixSelected: {
      color: theme.colors.text.brand,
    },
  });
}
