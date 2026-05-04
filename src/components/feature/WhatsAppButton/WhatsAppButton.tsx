import { MessageCircle } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

const WHATSAPP_NUMBER = '+573000000000';
const WHATSAPP_MESSAGE = 'Hola, necesito ayuda con MOLTECH';

export function WhatsAppButton() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('escanear');

  const handlePress = async () => {
    const url = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        const fallbackUrl = `https://wa.me/${WHATSAPP_NUMBER.replace('+', '')}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
        await Linking.openURL(fallbackUrl);
      }
    } catch (error) {
      console.warn('WhatsAppButton: failed to open', error);
    }
  };

  return (
    <Pressable
      onPress={() => {
        void handlePress();
      }}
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
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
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
