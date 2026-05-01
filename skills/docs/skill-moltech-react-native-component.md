---
name: moltech-react-native-component
description: Use this skill whenever creating, modifying, or refactoring React Native components for the MOLTECH mobile app (power bank rental). Triggers include any mention of building a "component", "screen", "view", "button", "card", "form", "modal" in React Native or Expo. Also triggers when the user asks for UI elements, styling components, applying the design system, adding accessibility, writing component tests, or implementing functional UI in the MOLTECH project. Use this skill any time React Native code is being written or reviewed for MOLTECH, even if the user doesn't explicitly say "follow the standards" — the standards apply by default in this project.
---

# MOLTECH — React Native Component Standard

This skill defines how to write React Native components for the MOLTECH mobile app. Every component must follow this standard. No exceptions without documented justification.

## Project context

- **Stack:** React Native + Expo, TypeScript strict, Expo Router, Zustand, TanStack Query, React Hook Form + Zod.
- **Architecture:** Layered (Presentation / Domain / Data). See `ARCHITECTURE.md`.
- **Styling:** `StyleSheet.create()` with theme tokens from `@/theme`.
- **Testing:** React Native Testing Library + Jest.

## Component categories — choose the right one

Before writing, classify the component:

| Category | Location | Purpose | Examples |
|---|---|---|---|
| **UI** | `src/components/ui/` | Design system primitives, no business logic | Button, Input, Card, Modal, Badge |
| **Form** | `src/components/forms/` | Composition with react-hook-form | LoginForm, PaymentMethodForm |
| **Domain** | `src/components/domain/` | MOLTECH-specific (knows about rentals, stations, payments) | StationCard, RentalTimer, PaymentMethodPicker |
| **Layout** | `src/components/layout/` | Scaffolds, headers, containers, error states | Screen, Header, EmptyState |
| **Screen** | `app/...` | Page-level (Expo Router) | LoginScreen, StationDetailScreen |

**If unsure between UI and Domain:** if it could be reused in another app without knowing about MOLTECH, it's UI. If it knows about rentals/stations/payments, it's Domain.

## Folder structure (mandatory)

Each component lives in its own folder:

```
ComponentName/
├── ComponentName.tsx        # Implementation
├── ComponentName.test.tsx   # Tests (mandatory if has logic)
├── ComponentName.types.ts   # Types (if 5+ props or complex)
└── index.ts                 # Re-export: export * from './ComponentName';
```

**Exception:** trivially simple components (< 50 lines, no tests, no complex types) can be a single file.

## Mandatory checklist for every component

Before considering a component done, verify ALL of these:

- [ ] Functional component (NO classes).
- [ ] Named export (except in `app/` where Expo Router requires default).
- [ ] Props typed via `interface`, named `<ComponentName>Props`.
- [ ] No `any` types. No non-null assertions (`!`). `as` only when justified.
- [ ] All user-visible strings via `t()` from i18n (no hardcoded strings).
- [ ] All colors/spacing/sizes from theme tokens (no hardcoded `#FFFFFF`, no magic `16`).
- [ ] Touch targets minimum 44x44 (iOS) / 48x48 (Android) for interactive elements.
- [ ] `accessibilityRole`, `accessibilityLabel`, `accessibilityState` on interactive elements.
- [ ] `testID` prop accepted (optional) and forwarded to root element.
- [ ] No `console.log`. Use `logger` from `@/utils/logger` if needed.
- [ ] No direct Axios / fetch calls. Use hooks from `src/queries/`.
- [ ] No direct SecureStore / MMKV calls. Use hooks or services.
- [ ] If interactive: handler is `handleXxx` internally, prop is `onXxx`.
- [ ] No `useMemo` / `useCallback` / `React.memo` unless profiled and justified.
- [ ] If component renders a list: uses `FlashList` not `FlatList`, `keyExtractor` with id (never index).

## Standard component template

```typescript
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/hooks/ui/useTheme';

import type { ButtonProps } from './Button.types';

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onPress,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = () => {
    if (disabled || loading) return;
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      disabled={disabled || loading}
      style={[
        styles.base,
        styles[variant],
        styles[size],
        isPressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      testID={testID}
    >
      <Text style={[styles.label, styles[`label_${variant}`]]}>
        {loading ? t('common.loading') : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  // variants, sizes, states...
});
```

## Standard types file template

```typescript
// Button.types.ts
import type { ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
  testID?: string;
}
```

## Index file template

```typescript
// index.ts
export * from './Button';
export type * from './Button.types';
```

## Standard test template

```typescript
// Button.test.tsx
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './Button';

describe('Button', () => {
  it('renders label', () => {
    render(<Button label="Submit" onPress={jest.fn()} />);
    expect(screen.getByText('Submit')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const handlePress = jest.fn();
    render(<Button label="Submit" onPress={handlePress} testID="btn" />);
    fireEvent.press(screen.getByTestId('btn'));
    expect(handlePress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const handlePress = jest.fn();
    render(<Button label="Submit" onPress={handlePress} disabled testID="btn" />);
    fireEvent.press(screen.getByTestId('btn'));
    expect(handlePress).not.toHaveBeenCalled();
  });

  it('does not call onPress when loading', () => {
    const handlePress = jest.fn();
    render(<Button label="Submit" onPress={handlePress} loading testID="btn" />);
    fireEvent.press(screen.getByTestId('btn'));
    expect(handlePress).not.toHaveBeenCalled();
  });

  it('exposes correct accessibility role', () => {
    render(<Button label="Submit" onPress={jest.fn()} testID="btn" />);
    expect(screen.getByTestId('btn').props.accessibilityRole).toBe('button');
  });
});
```

## Common patterns

### Loading and error states

If the component fetches data, ALWAYS handle three states explicitly:

```typescript
if (isLoading) return <Spinner />;
if (error) return <EmptyState type="error" onRetry={refetch} />;
if (!data) return <EmptyState type="empty" />;
return <ActualContent data={data} />;
```

Never render `undefined` content silently.

### Forms

Always use `react-hook-form` + Zod resolver. Never manage form state with `useState`.

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema } from '@/validators/auth.schema';

const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
  resolver: zodResolver(LoginSchema),
});
```

### Navigation

Use Expo Router's `router` for imperative navigation, `<Link>` for declarative.

```typescript
import { router, Link } from 'expo-router';

// Imperative
router.push('/rental/active');

// Declarative
<Link href="/rental/active">Ver alquiler</Link>;
```

NEVER hardcode routes as strings in many places. Use `src/constants/routes.ts` if a route is referenced 3+ times.

### Lists

```typescript
import { FlashList } from '@shopify/flash-list';

<FlashList
  data={stations}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <StationCard station={item} />}
  estimatedItemSize={120}
  ListEmptyComponent={<EmptyState type="no-stations" />}
/>
```

### Images

Use `expo-image`, not `Image` from react-native:

```typescript
import { Image } from 'expo-image';

<Image
  source={{ uri: station.imageUrl }}
  style={styles.image}
  placeholder={blurhash}
  contentFit="cover"
  transition={200}
/>
```

## Hard prohibitions

These will cause PR rejection in MOLTECH:

- `console.log` in production code.
- `any` types.
- Hardcoded colors, spacing, font sizes.
- Hardcoded user-visible strings (no i18n).
- Inline styles for static values (only for dynamic values like `width: progress * 100`).
- Class components.
- Direct Axios / fetch calls in components.
- Direct SecureStore / AsyncStorage / MMKV calls in components.
- `useMemo` / `useCallback` / `React.memo` without profiling justification.
- `FlatList` instead of `FlashList`.
- Missing accessibility props on interactive elements.
- Touch targets smaller than 44x44.
- More than 200 lines per component file (extract subcomponents).

## When you finish a component

Always end your work with this verification:

1. Re-read the mandatory checklist at the top of this skill.
2. Run mentally through every item.
3. If anything is missing, fix it BEFORE saying you're done.
4. If you skipped tests for a reason, document why with a comment.

## Related documents

- `ARCHITECTURE.md` — Layered Architecture details.
- `PROJECT_STRUCTURE.md` — Where each file lives.
- `CODING_STANDARDS.md` — TypeScript, ESLint, naming.
- `SECURITY.md` — Security rules that affect components.
