import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Mail } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { ApiError } from '@/api/error';
import { PasswordField } from '@/components/forms/PasswordField';
import { TextField } from '@/components/forms/TextField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { useLogin } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

// Form-layer schema: same shape as LoginInputSchema (validators/auth.schema)
// but with Spanish error messages for inline display. Type stays compatible
// with LoginInput (which is what the mutation expects), so no drift risk —
// adding a field server-side will surface as a TS error when wiring the
// mutation, not silently.
const loginFormSchema = z.object({
  email: z.email({ message: 'Ingresa un correo válido.' }),
  password: z.string().min(1, { message: 'Ingresa tu contraseña.' }),
});

type LoginForm = z.infer<typeof loginFormSchema>;

export default function LoginScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const login = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onBlur',
  });

  const onSubmit = (data: LoginForm) => {
    login.mutate(data);
  };

  // RHF's handleSubmit returns a Promise. Wrap it in a void-returning
  // callback so it can be passed to event props (onPress, onSubmitEditing)
  // without tripping @typescript-eslint/no-misused-promises.
  const handleSubmitPress = () => {
    void handleSubmit(onSubmit)();
  };

  const serverErrorMessage =
    login.error instanceof ApiError
      ? login.error.message
      : login.error
        ? 'No pudimos iniciar sesión. Intenta de nuevo.'
        : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.brand}>MOLTECH</Text>
            <Text style={styles.tagline}>Confiabilidad en movimiento</Text>
          </View>

          <View style={styles.card}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  ref={ref}
                  label="Correo electrónico"
                  placeholder="Ingresa tu correo"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  leftIcon={<Mail size={theme.iconSize.md} color={theme.colors.icon.default} />}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <PasswordField
                  ref={ref}
                  label="Contraseña"
                  placeholder="Ingresa tu contraseña"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  returnKeyType="go"
                  onSubmitEditing={handleSubmitPress}
                  leftIcon={<Lock size={theme.iconSize.md} color={theme.colors.icon.default} />}
                />
              )}
            />

            {serverErrorMessage ? (
              <View style={styles.serverError}>
                <Text style={styles.serverErrorText}>{serverErrorMessage}</Text>
              </View>
            ) : null}

            <PrimaryButton
              label="Iniciar sesión"
              onPress={handleSubmitPress}
              loading={login.isPending}
              rightIcon={<ArrowRight size={theme.iconSize.md} color={theme.colors.text.inverse} />}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    flex: {
      flex: 1,
    },
    scroll: {
      flexGrow: 1,
      padding: theme.spacing[5],
      gap: theme.spacing[8],
      justifyContent: 'center',
    },
    header: {
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    brand: {
      ...theme.typography.display.md,
      color: theme.colors.text.brand,
    },
    tagline: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.xl,
      padding: theme.spacing[5],
      gap: theme.spacing[4],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    serverError: {
      backgroundColor: theme.colors.status.errorTint,
      borderRadius: theme.radii.md,
      padding: theme.spacing[3],
    },
    serverErrorText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.error,
    },
  });
}
