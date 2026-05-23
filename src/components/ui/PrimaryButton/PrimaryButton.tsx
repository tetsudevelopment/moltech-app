import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';
import type { PressableProps } from 'react-native';

interface PrimaryButtonProps extends Omit<PressableProps, 'style' | 'children' | 'disabled'> {
  label: string;
  onPress: () => void;
  loading?: boolean;
  // Optional label shown next to the spinner while `loading` is true. If
  // omitted, the spinner replaces the label entirely (legacy behavior).
  loadingLabel?: string;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  // Optional theme override. When provided, the button renders with
  // this theme instead of the one returned by useTheme(). Used by
  // screens that pin themselves to a specific mode (e.g. Login is
  // forced to lightTheme regardless of system preference).
  theme?: Theme | undefined;
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  loadingLabel,
  disabled = false,
  leftIcon,
  rightIcon,
  theme: themeOverride,
  ...rest
}: PrimaryButtonProps) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.buttonDisabled,
        pressed && !isDisabled && styles.buttonPressed,
      ]}
      {...rest}
    >
      {loading ? (
        loadingLabel !== undefined ? (
          <View style={styles.content}>
            <ActivityIndicator color={theme.colors.text.inverse} />
            <Text style={styles.label}>{loadingLabel}</Text>
          </View>
        ) : (
          <ActivityIndicator color={theme.colors.text.inverse} />
        )
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
          <Text style={styles.label}>{label}</Text>
          {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    button: {
      backgroundColor: theme.colors.bg.brand,
      borderRadius: theme.radii.lg,
      paddingVertical: theme.spacing[4],
      paddingHorizontal: theme.spacing[6],
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 56,
    },
    buttonPressed: {
      backgroundColor: theme.palette.primary[600],
    },
    buttonDisabled: {
      backgroundColor: theme.palette.primary[300],
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    label: {
      ...theme.typographyVariants.bodyLgSemibold,
      color: theme.colors.text.inverse,
    },
    iconLeft: {
      marginRight: theme.spacing[1],
    },
    iconRight: {
      marginLeft: theme.spacing[1],
    },
  });
}
