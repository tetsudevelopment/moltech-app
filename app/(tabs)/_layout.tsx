import { Tabs } from 'expo-router';
import { CreditCard, Home, QrCode, User } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/hooks/ui/useTheme';

const TAB_ICON_SIZE = 24;

export default function TabsLayout() {
  const theme = useTheme();
  const { t } = useTranslation('common');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.text.brand,
        tabBarInactiveTintColor: theme.colors.text.secondary,
        tabBarStyle: {
          backgroundColor: theme.colors.bg.surface,
          borderTopColor: theme.colors.border.default,
          borderTopWidth: 1,
          paddingTop: theme.spacing[1],
        },
        tabBarLabelStyle: {
          ...theme.typography.label.sm,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.inicio'),
          tabBarIcon: ({ color }) => <Home size={TAB_ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen
        name="escanear"
        options={{
          title: t('tabs.escanear'),
          tabBarIcon: ({ color }) => <QrCode size={TAB_ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen
        name="pagos"
        options={{
          title: t('tabs.pagos'),
          tabBarIcon: ({ color }) => <CreditCard size={TAB_ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: t('tabs.perfil'),
          tabBarIcon: ({ color }) => <User size={TAB_ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen
        name="rental-history"
        options={{
          // Sub-screen reachable from Perfil; not surfaced in the tab bar.
          href: null,
        }}
      />
    </Tabs>
  );
}
