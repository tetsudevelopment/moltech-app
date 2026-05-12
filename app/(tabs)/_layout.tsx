import { Tabs, useGlobalSearchParams, useSegments } from 'expo-router';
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

  // rental-history and rental-detail are reachable from BOTH Tab Inicio
  // (Home → Historial card) and Tab Perfil (Perfil → Historial → tap
  // item). To avoid lighting both tabs simultaneously, we read the
  // `from` param the entry-points pass through (Inicio sets
  // from='inicio', Perfil sets from='perfil', anything else defaults
  // to 'perfil'). Default favors Perfil because historically these
  // screens lived under that tab.
  const params = useGlobalSearchParams<{ from?: string }>();
  const isOnSharedRentalRoute =
    segments.includes('rental-history') || segments.includes('rental-detail');
  const fromInicio = params.from === 'inicio';
  const fromPerfil = !fromInicio;
  const isOnPerfilSubscreen =
    segments.includes('editar-perfil') ||
    segments.includes('soporte-tecnico') ||
    segments.includes('cambiar-contrasena') ||
    (isOnSharedRentalRoute && fromPerfil);
  const isOnInicioSubscreen =
    (isOnSharedRentalRoute && fromInicio) || segments.includes('notificaciones');
  // Same pattern for Escanear: the rental-checkout flow (configurar-alquiler →
  // recibo) is reached from a marker tap inside Escanear, so the Escanear tab
  // stays visually active throughout the flow.
  const isOnEscanearSubscreen =
    segments.includes('configurar-alquiler') ||
    segments.includes('recibo') ||
    segments.includes('scan-qr-powerbank') ||
    segments.includes('alquiler-activo') ||
    segments.includes('scan-qr-return') ||
    segments.includes('recibo-final');
  // Pagos has a single sub-screen for now (editar-tarjeta), reached
  // from the "Editar" link of the default card. Keeps the Pagos tab
  // highlighted while the user is editing.
  const isOnPagosSubscreen = segments.includes('editar-tarjeta');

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
          tabBarIcon: ({ focused, color }) => (
            <Home
              size={TAB_ICON_SIZE}
              color={focused || isOnInicioSubscreen ? theme.colors.text.brand : color}
            />
          ),
          tabBarLabel: ({ focused, color, children }) => (
            <Text
              style={{
                ...theme.typography.label.sm,
                color: focused || isOnInicioSubscreen ? theme.colors.text.brand : color,
              }}
            >
              {children}
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="escanear"
        options={{
          title: t('tabs.escanear'),
          tabBarIcon: ({ focused, color }) => (
            <QrCode
              size={TAB_ICON_SIZE}
              color={focused || isOnEscanearSubscreen ? theme.colors.text.brand : color}
            />
          ),
          tabBarLabel: ({ focused, color, children }) => (
            <Text
              style={{
                ...theme.typography.label.sm,
                color: focused || isOnEscanearSubscreen ? theme.colors.text.brand : color,
              }}
            >
              {children}
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="pagos"
        options={{
          title: t('tabs.pagos'),
          tabBarIcon: ({ focused, color }) => (
            <CreditCard
              size={TAB_ICON_SIZE}
              color={focused || isOnPagosSubscreen ? theme.colors.text.brand : color}
            />
          ),
          tabBarLabel: ({ focused, color, children }) => (
            <Text
              style={{
                ...theme.typography.label.sm,
                color: focused || isOnPagosSubscreen ? theme.colors.text.brand : color,
              }}
            >
              {children}
            </Text>
          ),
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
      <Tabs.Screen
        name="editar-perfil"
        options={{
          // Sub-screen reachable from Perfil avatar edit button.
          href: null,
        }}
      />
      <Tabs.Screen
        name="soporte-tecnico"
        options={{
          // Sub-screen reachable from Perfil → Soporte Técnico.
          href: null,
        }}
      />
      <Tabs.Screen
        name="cambiar-contrasena"
        options={{
          // Sub-screen reachable from Perfil → Cambiar Contraseña.
          href: null,
        }}
      />
      <Tabs.Screen
        name="rental-detail"
        options={{
          // Sub-screen reachable from rental-history (which itself is
          // reachable from Tab Inicio "Historial" card and Tab Perfil).
          href: null,
        }}
      />
      <Tabs.Screen
        name="editar-tarjeta"
        options={{
          // Sub-screen reachable from Tab Pagos → tap "Editar" on the
          // default card.
          href: null,
        }}
      />
      <Tabs.Screen
        name="configurar-alquiler"
        options={{
          // Sub-screen reachable from Escanear → bottom sheet "DESBLOQUEAR".
          href: null,
        }}
      />
      <Tabs.Screen
        name="recibo"
        options={{
          // Sub-screen reached after the payment loader resolves.
          href: null,
        }}
      />
      <Tabs.Screen
        name="scan-qr-powerbank"
        options={{
          // Sub-screen reached from Escanear bottom sheet "DESBLOQUEAR".
          href: null,
        }}
      />
      <Tabs.Screen
        name="alquiler-activo"
        options={{
          // Sub-screen reached from recibo "Ver estado del alquiler" (or
          // any other entry point once we surface the active rental).
          href: null,
        }}
      />
      <Tabs.Screen
        name="scan-qr-return"
        options={{
          // Sub-screen reached from alquiler-activo "Devolver Powerbank".
          href: null,
        }}
      />
      <Tabs.Screen
        name="recibo-final"
        options={{
          // Sub-screen reached after the return scan completes.
          href: null,
        }}
      />
      <Tabs.Screen
        name="notificaciones"
        options={{
          // Sub-screen reached from the bell in tab-root headers.
          // Stays under the Inicio tab visually (see isOnInicioSubscreen).
          href: null,
        }}
      />
    </Tabs>
  );
}
