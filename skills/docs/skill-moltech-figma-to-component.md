---
name: moltech-figma-to-component
description: Use this skill ANY time a Figma design needs to be translated into a React Native component for the MOLTECH mobile app. Triggers include any mention of "convert this Figma", "build this from Figma", "implement this design", "make this screen from the mockup", "translate this Figma file/frame to code", "use the Figma MCP", "this design needs to be coded", or when the user pastes a Figma link or screenshot expecting code generation. Also triggers when reviewing whether code matches the original Figma design or when adapting Figma values to MOLTECH's design system. Use this skill instead of generic "Figma to React" approaches — MOLTECH has a strict design system and the translation MUST respect it. Even if the user only says "code this design" with a screenshot, this skill applies.
---

# MOLTECH — Figma to Component Translation

This skill defines how to translate a Figma design into a React Native component for the MOLTECH mobile app. The translation must respect MOLTECH's design system (`DESIGN_SYSTEM.md`) — Figma values are mapped to design tokens, NOT hardcoded.

**Read this entire skill before generating code from any Figma design.**

## Core principle

**The design system is the source of truth, not the Figma file.**

Figma files often have:
- Slight inconsistencies between similar elements (e.g., one button at 11px padding, another at 12px).
- Colors that drift from the official palette (e.g., `#E40714` instead of `#E30613`).
- Spacing values that don't match the 4px system (e.g., 15px instead of 16px).

When generating code, **the system wins**. Round to the nearest token. The result will be more consistent and visually identical to the human eye.

## What you receive

You may receive any of these inputs:

1. **A Figma link** — and the user has the Figma MCP active.
2. **A screenshot or image** — pasted in the chat.
3. **A description** — "make a card that shows X, Y, Z".
4. **A combination** — e.g., a screenshot + verbal instructions.

## Mapping protocol

Before writing any code, walk through this 6-step protocol:

### Step 1: Identify the component category

Determine which folder it belongs to (per `PROJECT_STRUCTURE.md`):

- **`src/components/ui/`** — design system primitives, no MOLTECH-specific knowledge. Examples: Button, Input, Card, Badge.
- **`src/components/forms/`** — composition with react-hook-form. Examples: LoginForm, AddPaymentMethodForm.
- **`src/components/domain/`** — knows about MOLTECH entities. Examples: StationCard, RentalTimer, PowerBankBattery, CreditCardDisplay.
- **`src/components/layout/`** — scaffolds. Examples: Screen, Header, EmptyState.
- **`app/...`** — full screens (Expo Router).

If unsure between UI and Domain: if it could be reused in another project (a generic "Card"), it's UI. If it knows about rentals/stations/payments, it's Domain.

### Step 2: Map colors to tokens

Look at the Figma colors and map each to the closest MOLTECH semantic token:

| If Figma shows... | Map to token |
|---|---|
| Anything close to `#E30613` (red) | `colors.bg.brand` or `colors.text.brand` |
| Anything close to `#000000` (black) | `colors.text.primary` (text) or `colors.bg.inverted` (background) |
| Anything close to `#FFFFFF` (white) | `colors.bg.surface` or `colors.text.inverse` |
| Anything close to `#F5F5F5` (light gray) | `colors.bg.canvas` or `colors.bg.surfaceAlt` |
| Anything close to `#666666` (medium gray) | `colors.text.muted` |
| Anything close to `#757575` (gray) | `colors.text.secondary` |
| Anything close to `#00C853` (green) | `colors.text.success` or `colors.status.success` |
| Anything close to `#FFEBEE` (red tint) | `colors.bg.brandTint` or `colors.status.errorTint` |
| Anything close to `#E8F5E9` (green tint) | `colors.status.successTint` |

**If a color doesn't match any token within ~15% RGB distance, FLAG IT.** Don't silently introduce a new color. Tell the user: "This color doesn't exist in the system. Should we add it as a new token, or use the closest existing one?"

### Step 3: Map typography to tokens

Identify in Figma: font family, size, weight.

**Family must always be Inter.** If Figma shows another font, flag it — likely a mistake or placeholder.

Map sizes to the closest scale token:

| Figma size | Token | Notes |
|---|---|---|
| 30-36 | `typography.display.lg` | Hero displays |
| 28-32 | `typography.display.md` | Emotional headlines |
| 26-28 | `typography.display.sm` | Screen headers |
| 22-25 | `typography.heading.lg` | Important headings |
| 19-21 | `typography.heading.md` | Subtitles |
| 17-19 | `typography.heading.sm` | Secondary headings |
| 15-17 | `typography.body.lg` | Large body |
| 13-15 | `typography.body.md` | **Default body** |
| 12-13 | `typography.body.sm` | Dense body |
| 11-12 | `typography.label.md` | Form labels, tab labels |
| 9-11 | `typography.label.sm` | Footers, captions |

For weight, pick the closest of: 400 (regular), 500 (medium), 600 (semibold), 700 (bold).

If the design has italic or another style, flag it — MOLTECH doesn't use italics in UI.

### Step 4: Map spacing to the 4px system

Measure spacing in Figma (between elements, paddings). Round to the nearest token in the 4px system:

| Figma value | Token | Token value |
|---|---|---|
| 1-3 | `spacing[1]` | 4 |
| 5-9 | `spacing[2]` | 8 |
| 10-13 | `spacing[3]` | 12 |
| 14-17 | `spacing[4]` | 16 |
| 18-21 | `spacing[5]` | 20 |
| 22-25 | `spacing[6]` | 24 |
| 30-34 | `spacing[8]` | 32 |
| 38-42 | `spacing[10]` | 40 |
| 46-50 | `spacing[12]` | 48 |

If a Figma value is exactly between two tokens (e.g., 18 between `spacing[4]=16` and `spacing[5]=20`), pick the smaller one — most apps look better with slightly tighter spacing.

### Step 5: Map border radius

| Figma value | Token | Token value |
|---|---|---|
| 4-7 | `radii.sm` | 6 |
| 7-9 | `radii.md` | 8 |
| 10-13 | `radii.lg` | 12 |
| 14-17 | `radii.xl` | 16 |
| 18-21 | `radii['2xl']` | 20 |
| 22-25 | `radii['3xl']` | 24 |
| 100+ | `radii.full` | 999 |

### Step 6: Map shadows

If the Figma shows a shadow:
- Look at Y offset and blur radius.
- Map to the closest `shadows.sm/md/lg/xl/2xl`.
- Don't replicate exact iOS shadow values — use the system tokens.

If it's hard to tell, default to `shadows.md` for cards and `shadows.lg` for floating elements.

## Output structure

After applying the protocol, output:

### 1. Mapping report (always first)

Before showing code, present a brief mapping report so the user knows what decisions were made:

```
Detected in Figma → Mapped to system

Colors:
  #E30613         → colors.bg.brand
  #FFFFFF         → colors.bg.surface
  #757575         → colors.text.secondary

Typography:
  Inter 28/Bold   → typography.display.sm
  Inter 14/Reg    → typography.body.md

Spacing:
  16px padding    → spacing[4]
  24px gap        → spacing[6]

Radius:
  12px corners    → radii.lg

Shadow:
  Soft drop       → shadows.md

Notes:
  - Figma had 15px padding in one place; rounded to 16 (spacing[4]) for consistency.
  - Figma green is slightly darker (#00B848) than system success (#00C853); used system value.
```

### 2. The component code

Follow the standard from skill `moltech-react-native-component`:

- Functional component with hooks.
- Named export (or default in `app/`).
- Props typed via interface.
- All values from theme tokens.
- Accessibility props on interactive elements.
- `testID` accepted and forwarded.
- Uses `t()` for user-visible strings.

### 3. Standard imports template

```typescript
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/hooks/ui/useTheme';
import { type Theme } from '@/theme';

import type { ComponentNameProps } from './ComponentName.types';
```

### 4. Style with theme

Always create styles via a function that takes the theme, so dark mode works automatically:

```typescript
export function StationCard({ station, onPress, testID }: StationCardProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <Pressable
      onPress={onPress}
      style={styles.container}
      accessibilityRole="button"
      accessibilityLabel={t('station.cardA11yLabel', { name: station.nombre })}
      testID={testID}
    >
      {/* ... */}
    </Pressable>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.xl,
      padding: theme.spacing[5],
      ...theme.shadows.md,
    },
    title: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
  });
```

## Common patterns from MOLTECH designs

These are recurrent patterns observed in the Figma designs. Recognize them and apply consistently:

### Pattern: Status badge

A small pill-shaped badge with status color and tint.

```typescript
// Detected: small rounded label like "ACTIVO", "EN LÍNEA", "5 disponibles"
<View style={styles.badge}>
  <Text style={styles.badgeText}>{label}</Text>
</View>

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[1],
    borderRadius: theme.radii.full,
    backgroundColor: theme.colors.status.successTint,
  },
  badgeText: {
    ...theme.typographyVariants.labelMdBold,
    color: theme.colors.text.success,
  },
});
```

### Pattern: Stat card

Card with big number and label below.

```typescript
// Detected: card with "12 / ALQUILERES TOTALES"
<View style={styles.statCard}>
  <Text style={styles.value}>{value}</Text>
  <Text style={styles.label}>{label}</Text>
</View>

const styles = createStyles(theme) => StyleSheet.create({
  statCard: {
    backgroundColor: theme.colors.bg.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[5],
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  value: {
    ...theme.typography.heading.lg,
    color: theme.colors.text.brand,
  },
  label: {
    ...theme.typography.label.md,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
    marginTop: theme.spacing[1],
  },
});
```

### Pattern: Banner / Alert

A horizontal card with icon + content + optional close.

```typescript
// Detected: "PROMOCIÓN DEL DÍA" banner, or "Nota importante" warning
<View style={styles.banner}>
  <View style={styles.iconBox}>{/* icon */}</View>
  <View style={styles.content}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.body}>{message}</Text>
  </View>
  {onClose && <Pressable onPress={onClose}>{/* X */}</Pressable>}
</View>
```

### Pattern: List item with leading icon, trailing value

Used in profile, history, settings.

```typescript
// Detected: "[icon] Title \n Subtitle ........... [value or chevron]"
<View style={styles.row}>
  <View style={styles.icon}>{/* icon */}</View>
  <View style={styles.middle}>
    <Text style={styles.title}>{title}</Text>
    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
  </View>
  <View style={styles.trailing}>{/* value or chevron */}</View>
</View>
```

### Pattern: Selector grid

For hour selection in rental config, or any grid of options.

```typescript
// Detected: 4-column grid of squares with numbers
<View style={styles.grid}>
  {options.map((opt) => {
    const isSelected = opt === selected;
    return (
      <Pressable
        key={opt}
        onPress={() => onSelect(opt)}
        style={[styles.cell, isSelected && styles.cellSelected]}
      >
        <Text style={[styles.cellText, isSelected && styles.cellTextSelected]}>
          {opt}
        </Text>
      </Pressable>
    );
  })}
</View>
```

## Hard prohibitions

When translating Figma to code, NEVER:

- Hardcode colors (`#E30613`, `#FFFFFF`). Use tokens.
- Hardcode spacing (`16`, `24`). Use `theme.spacing[N]`.
- Hardcode font sizes (`14`, `28`). Use `theme.typography.x.y`.
- Use a font family other than Inter.
- Skip the mapping report — the user must see what decisions you made.
- Generate code that only works in light mode (always use semantic tokens).
- Skip accessibility props on interactive elements.
- Generate hardcoded user-visible strings without `t()` (i18n).
- Use `console.log` in the generated code.
- Use `any` types.

## When the design has elements not yet in the system

If the Figma has something not covered by the design system (e.g., a specific gradient, a unique animation, a custom shape):

**STOP and report it to the user.**

```
The design includes [specific element] that doesn't exist in the current
design system. Options:

1. Add it as a new token to DESIGN_SYSTEM.md (recommended if it appears in
   multiple places).
2. Use the closest existing token (slight visual deviation).
3. Implement it as a one-off with a code comment justifying why.

Which option do you prefer?
```

Don't silently invent values. The user must make the decision.

## Special case: Generating a screen (full page)

If the Figma input is a full screen (not just a component):

1. **Identify all the components** that compose the screen.
2. **Check which exist already** in `src/components/` (mention them).
3. **List which need to be created** (mention them).
4. **Generate the screen file** in `app/...` that composes them.
5. **Generate any missing components** as separate files.

Don't put all the markup inline in the screen. Extract reusable pieces into components in `src/components/`.

## Checklist before saying "done"

- [ ] Mapping report shown to user.
- [ ] No hardcoded colors, spacing, fonts.
- [ ] Theme tokens used throughout.
- [ ] Works in light AND dark mode (by using semantic tokens, this is automatic).
- [ ] All user-visible strings via `t()`.
- [ ] All interactive elements have `accessibilityRole` and `accessibilityLabel`.
- [ ] `testID` prop accepted and forwarded.
- [ ] Component category determined and file in correct folder.
- [ ] Types in separate file if 5+ props or complex.
- [ ] Tests file scaffolded (even if empty).
- [ ] No `any` types.
- [ ] No `console.log`.

## Related documents

- `DESIGN_SYSTEM.md` — Source of truth for tokens, palette, typography, spacing.
- `PROJECT_STRUCTURE.md` — Where each file goes.
- `CODING_STANDARDS.md` — TypeScript strict rules.
- Skill `moltech-react-native-component` — Standards for any RN component (this skill builds on top).
