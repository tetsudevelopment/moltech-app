import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface PolicySectionProps {
  title: string;
  body: string;
}

export function PolicySection({ title, body }: PolicySectionProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    body: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      lineHeight: 22,
    },
  });
}
