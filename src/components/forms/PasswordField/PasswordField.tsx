import { Eye, EyeOff } from 'lucide-react-native';
import { forwardRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

import { TextField } from '@/components/forms/TextField';
import { useTheme } from '@/hooks/ui/useTheme';

import type { TextFieldProps } from '@/components/forms/TextField';
import type { TextInput } from 'react-native';

type PasswordFieldProps = Omit<TextFieldProps, 'secureTextEntry' | 'rightIcon'>;

const TOGGLE_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(
  function PasswordField(props, ref) {
    const themeFromHook = useTheme();
    // Honor the optional theme override inherited from TextFieldProps,
    // so callers (e.g. Login) can pin a specific mode. The full props
    // (including theme) are spread to the inner TextField, so the
    // override propagates without extra wiring.
    const theme = props.theme ?? themeFromHook;
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(false);

    const handleToggle = () => {
      setIsVisible((prev) => !prev);
    };

    const Icon = isVisible ? EyeOff : Eye;

    return (
      <TextField
        ref={ref}
        secureTextEntry={!isVisible}
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="password"
        rightIcon={
          <Pressable
            onPress={handleToggle}
            accessibilityRole="button"
            accessibilityLabel={isVisible ? t('passwordToggle.hide') : t('passwordToggle.show')}
            hitSlop={TOGGLE_HIT_SLOP}
          >
            <Icon size={theme.iconSize.md} color={theme.colors.icon.default} />
          </Pressable>
        }
        {...props}
      />
    );
  },
);
