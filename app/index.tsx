import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/error';
import { useTheme } from '@/hooks/ui/useTheme';
import { useLogin, useLogout, useStoredSession } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

const TEST_EMAIL = 'brayan@moltech.test';
const TEST_PASSWORD = 'password123';

export default function Index() {
  const theme = useTheme();
  const styles = createStyles(theme);

  const session = useStoredSession();
  const login = useLogin();
  const logout = useLogout();

  const handleLogin = () => {
    login.mutate(
      { email: TEST_EMAIL, password: TEST_PASSWORD },
      {
        onError: (error) => {
          console.warn('[index] login error:', error);
        },
      },
    );
  };

  const handleLogout = () => {
    logout.mutate();
  };

  const sessionLabel = !session.data ? 'No session' : 'Session active';
  const sessionDetail = !session.data
    ? 'Tokens not yet stored.'
    : `Access token: ${session.data.accessToken.slice(0, 24)}...`;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.brand}>MOLTECH</Text>
        <Text style={styles.tagline}>MSW E2E TEST</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Session state</Text>
        <Text style={styles.body}>
          Status: <Text style={styles.bodyEmphasis}>{sessionLabel}</Text>
        </Text>
        <Text style={styles.body}>{sessionDetail}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Test MSW login</Text>
        <Text style={styles.helpText}>{`Credentials: ${TEST_EMAIL} / ${TEST_PASSWORD}`}</Text>

        <Pressable
          accessibilityRole="button"
          onPress={handleLogin}
          disabled={login.isPending}
          style={[styles.button, styles.buttonPrimary, login.isPending && styles.buttonDisabled]}
        >
          <Text style={styles.buttonText}>
            {login.isPending ? 'Logging in...' : 'Login (mock)'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={handleLogout}
          disabled={logout.isPending || !session.data}
          style={[
            styles.button,
            styles.buttonSecondary,
            (logout.isPending || !session.data) && styles.buttonDisabled,
          ]}
        >
          <Text style={styles.buttonText}>{logout.isPending ? 'Logging out...' : 'Logout'}</Text>
        </Pressable>

        {login.data ? (
          <View style={styles.resultBlock}>
            <Text style={styles.resultTitle}>Login success</Text>
            <Text style={styles.resultRow}>
              {`User: ${login.data.user.nombres} ${login.data.user.apellidos}`}
            </Text>
            <Text style={styles.resultRow}>{`Email: ${login.data.user.email ?? '—'}`}</Text>
            <Text style={styles.resultRow}>{`Estado: ${login.data.user.estado}`}</Text>
            <Text style={styles.resultRow}>{`Provider: ${login.data.user.authProvider}`}</Text>
          </View>
        ) : null}

        {login.error instanceof ApiError ? (
          <View style={styles.errorBlock}>
            <Text style={styles.errorTitle}>Login error</Text>
            <Text style={styles.errorRow}>{`Code: ${login.error.code}`}</Text>
            <Text style={styles.errorRow}>{`HTTP: ${login.error.httpStatus}`}</Text>
            <Text style={styles.errorRow}>{`Message: ${login.error.message}`}</Text>
          </View>
        ) : null}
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
    helpText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing[2],
    },
    button: {
      paddingVertical: theme.spacing[3],
      paddingHorizontal: theme.spacing[4],
      borderRadius: theme.radii.md,
      alignItems: 'center',
      marginTop: theme.spacing[2],
    },
    buttonPrimary: {
      backgroundColor: theme.colors.bg.brand,
    },
    buttonSecondary: {
      backgroundColor: theme.colors.bg.inverted,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    resultBlock: {
      marginTop: theme.spacing[3],
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 1,
      borderColor: theme.colors.status.success,
    },
    resultTitle: {
      ...theme.typography.heading.sm,
      color: theme.colors.status.success,
      marginBottom: theme.spacing[2],
    },
    resultRow: {
      ...theme.typography.body.sm,
      color: theme.colors.text.primary,
    },
    errorBlock: {
      marginTop: theme.spacing[3],
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 1,
      borderColor: theme.colors.status.error,
    },
    errorTitle: {
      ...theme.typography.heading.sm,
      color: theme.colors.status.error,
      marginBottom: theme.spacing[2],
    },
    errorRow: {
      ...theme.typography.body.sm,
      color: theme.colors.text.primary,
    },
  });
}
