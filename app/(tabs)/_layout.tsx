import { Tabs, useSegments } from 'expo-router';
import { CreditCard, Home, QrCode, User } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

const TAB_ICON_SIZE = 24;

export default function TabsLayout() {
  const theme = useTheme();
  const { t } = useTranslation('common');
  // Cast to string[] so .includes() works against arbitrary segment names —
  // typedRoutes infers a narrower union that rejects segments outside the
  // current group's known routes.
  const segments = useSegments() as string[];

  // rental-history is registered with href: null (invisible in the tab
  // bar) but UX-wise it is a sub-screen of Perfil, so we keep the Perfil
  // tab visually active while the user is on it. Overriding tabBarIcon
  // and tabBarLabel for the Perfil entry is the least invasive way:
  // we leave the global active/inactive colors alone and only "lie"
  // about Perfil's color when the current segment is rental-history.
  const isOnPerfilSubscreen = segments.includes('rental-history');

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
          tabBarIcon: ({ focused, color }) => (
            <User
              size={TAB_ICON_SIZE}
              color={focused || isOnPerfilSubscreen ? theme.colors.text.brand : color}
            />
          ),
          tabBarLabel: ({ focused, color, children }) => (
            <Text
              style={{
                ...theme.typography.label.sm,
                color: focused || isOnPerfilSubscreen ? theme.colors.text.brand : color,
              }}
            >
              {children}
            </Text>
          ),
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
