import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  error?: string | undefined;
  theme?: Theme | undefined;
}

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

export function Checkbox({
  checked,
  onChange,
  children,
  error,
  theme: themeOverride,
}: CheckboxProps) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme, error !== undefined);

  const handleToggle = () => {
    onChange(!checked);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Pressable
          onPress={handleToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          hitSlop={HIT_SLOP}
          style={[styles.box, checked && styles.boxChecked]}
        >
          {checked ? (
            <Check size={theme.iconSize.sm} color={theme.colors.text.inverse} strokeWidth={3} />
          ) : null}
        </Pressable>
        <View style={styles.labelContainer}>{children}</View>
      </View>
    </View>
  );
}

function createStyles(theme: Theme, hasError: boolean) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[1],
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
    },
    box: {
      width: 22,
      height: 22,
      borderRadius: theme.radii.sm,
      borderWidth: 2,
      borderColor: hasError ? theme.colors.status.error : theme.colors.border.default,
      backgroundColor: theme.colors.bg.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    boxChecked: {
      backgroundColor: theme.colors.bg.brand,
      borderColor: theme.colors.bg.brand,
    },
    labelContainer: {
      flex: 1,
    },
  });
}
