import { Eye, EyeOff } from 'lucide-react-native';
import { forwardRef, useState } from 'react';
import { Pressable } from 'react-native';

import { TextField } from '@/components/forms/TextField';
import { useTheme } from '@/hooks/ui/useTheme';

import type { TextFieldProps } from '@/components/forms/TextField';
import type { TextInput } from 'react-native';

type PasswordFieldProps = Omit<TextFieldProps, 'secureTextEntry' | 'rightIcon'>;

const TOGGLE_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(
  function PasswordField(props, ref) {
    const theme = useTheme();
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
            accessibilityLabel={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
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
