import { MessageCircle } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text } from 'react-native';

import { MOLTECH_WHATSAPP_NUMBER } from '@/constants/business/support';
import { useTheme } from '@/hooks/ui/useTheme';
import { openWhatsApp } from '@/utils/whatsapp';

import type { Theme } from '@/theme';

const WHATSAPP_MESSAGE = 'Hola, necesito ayuda con MOLTECH';

export function WhatsAppButton() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('escanear');

  const handlePress = () => {
    void openWhatsApp(MOLTECH_WHATSAPP_NUMBER, WHATSAPP_MESSAGE);
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={t('whatsapp')}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <MessageCircle size={20} color={theme.colors.text.inverse} fill={theme.colors.text.inverse} />
      <Text style={styles.text}>{t('whatsapp')}</Text>
    </Pressable>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
      backgroundColor: theme.colors.social.whatsapp.bg,
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.full,
      ...theme.shadows.md,
      shadowOpacity: 0.2,
      elevation: 4,
    },
    buttonPressed: {
      opacity: 0.85,
    },
    text: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
  });
}
