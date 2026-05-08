import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface FaqItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onPress: () => void;
}

export function FaqItem({ question, answer, isOpen, onPress }: FaqItemProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={question}
        style={styles.header}
      >
        <Text style={styles.question}>{question}</Text>
        {isOpen ? (
          <ChevronUp size={20} color={theme.colors.icon.default} />
        ) : (
          <ChevronDown size={20} color={theme.colors.icon.default} />
        )}
      </TouchableOpacity>

      {isOpen ? (
        <View style={styles.answerWrapper}>
          <View style={styles.divider} />
          <Text style={styles.answer}>{answer}</Text>
        </View>
      ) : null}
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
      overflow: 'hidden',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      paddingHorizontal: theme.spacing[4],
    },
    question: {
      flex: 1,
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    answerWrapper: {
      paddingHorizontal: theme.spacing[4],
      paddingBottom: theme.spacing[3],
      gap: theme.spacing[3],
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border.default,
    },
    answer: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
  });
}
