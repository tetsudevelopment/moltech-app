import { ChevronDown } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface CountrySelectProps {
  label?: string | undefined;
  value?: string | undefined;
  theme?: Theme | undefined;
}

export function CountrySelect({
  label,
  value = 'Colombia',
  theme: themeOverride,
}: CountrySelectProps) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {label !== undefined ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.field}>
        <Text style={styles.value}>{value}</Text>
        <ChevronDown size={theme.iconSize.md} color={theme.colors.icon.default} />
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[1],
    },
    label: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[1],
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
    },
    value: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
  });
}
