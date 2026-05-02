import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

export default function Index() {
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.brand}>MOLTECH</Text>
        <Text style={styles.tagline}>Power Bank Rental System</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Theme test</Text>
        <Text style={styles.body}>
          Mode: <Text style={styles.bodyEmphasis}>{theme.mode}</Text>
        </Text>
        <Text style={styles.body}>
          Brand color: <Text style={styles.brandText}>{theme.colors.bg.brand}</Text>
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Typography scale</Text>
        <Text style={styles.displayLg}>Display Lg</Text>
        <Text style={styles.displayMd}>Display Md</Text>
        <Text style={styles.headingLg}>Heading Lg</Text>
        <Text style={styles.headingMd}>Heading Md</Text>
        <Text style={styles.bodyLg}>Body Lg — Inter Regular</Text>
        <Text style={styles.body}>Body Md — Inter Regular</Text>
        <Text style={styles.label}>LABEL.MD</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Color samples</Text>
        <View style={styles.swatchRow}>
          <View style={[styles.swatch, { backgroundColor: theme.colors.bg.brand }]} />
          <View style={[styles.swatch, { backgroundColor: theme.colors.bg.inverted }]} />
          <View style={[styles.swatch, { backgroundColor: theme.colors.status.success }]} />
          <View style={[styles.swatch, { backgroundColor: theme.colors.status.warning }]} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    container: {
      padding: theme.spacing[5],
      gap: theme.spacing[3],
    },
    brand: {
      ...theme.typography.display.md,
      color: theme.colors.text.brand,
    },
    tagline: {
      ...theme.typography.label.md,
      color: theme.colors.text.secondary,
      textTransform: 'uppercase',
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border.default,
      marginVertical: theme.spacing[3],
    },
    sectionTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing[2],
    },
    body: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    bodyEmphasis: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    brandText: {
      ...theme.typographyVariants.bodyMdBold,
      color: theme.colors.text.brand,
    },
    displayLg: {
      ...theme.typography.display.lg,
      color: theme.colors.text.primary,
    },
    displayMd: {
      ...theme.typography.display.md,
      color: theme.colors.text.primary,
    },
    headingLg: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    headingMd: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    bodyLg: {
      ...theme.typography.body.lg,
      color: theme.colors.text.primary,
    },
    label: {
      ...theme.typography.label.md,
      color: theme.colors.text.secondary,
      textTransform: 'uppercase',
    },
    swatchRow: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    swatch: {
      width: 48,
      height: 48,
      borderRadius: theme.radii.md,
    },
  });
}
