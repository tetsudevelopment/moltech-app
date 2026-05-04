import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

export default function PerfilScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('escanear');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.center}>
        <Text style={styles.text}>{t('placeholder')}</Text>
      </View>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    text: { ...theme.typography.heading.md, color: theme.colors.text.secondary },
  });
}
