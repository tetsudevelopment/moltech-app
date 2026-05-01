# CODING_STANDARDS.md — MOLTECH Mobile App

> Reglas de estilo, herramientas de calidad y patrones de código.
> Complementa `PROJECT_STRUCTURE.md` (cómo se organiza el código) y `ARCHITECTURE.md` (cómo se diseña).
> Aquí está **cómo se escribe** el código.

---

## 1. Filosofía

### 1.1 Principios

1. **Consistencia > preferencias personales.** Una vez decidido, todos siguen lo mismo.
2. **Automatizado > manual.** Si una regla puede enforzarse con linter, se enforza con linter.
3. **Estricto por defecto.** Es más fácil aflojar después que apretar después.
4. **Legibilidad > brevedad.** Código que se lee 10 veces vs se escribe 1 vez.
5. **Errores explícitos > magic.** Lanzar errores claros vs comportamientos implícitos.
6. **TypeScript es serio.** `any` está prohibido. `as` requiere justificación.

### 1.2 Nivel de estricción: máximo razonable

Esta app sigue **ESLint con configuración Airbnb + adiciones**, TypeScript en modo `strict`, y reglas de calidad enforzadas en pre-commit.

La razón: prevenir bugs en una app que maneja pagos vale más que la fricción que genera el linter estricto.

---

## 2. Herramientas

### 2.1 Stack de calidad

| Herramienta | Propósito |
|---|---|
| **TypeScript** (`strict: true`) | Tipado estático estricto. |
| **ESLint** (Airbnb config + plugins) | Análisis estático. |
| **Prettier** | Formato automático. |
| **Husky** | Git hooks. |
| **lint-staged** | Lint solo de archivos cambiados. |
| **Commitlint** | Enforza Conventional Commits. |
| **TypeScript ESLint** | Reglas TS específicas. |
| **eslint-plugin-react-hooks** | Reglas de hooks. |
| **eslint-plugin-react-native** | Reglas específicas de RN. |
| **eslint-plugin-import** | Orden y validez de imports. |
| **eslint-plugin-boundaries** | Enforza dependencia entre capas. |
| **eslint-plugin-jsx-a11y** | Accesibilidad. |
| **eslint-plugin-i18n-json** | Validación de JSON de traducciones. |

### 2.2 Configuración de TypeScript

`tsconfig.json` con como mínimo:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  }
}
```

**Las flags más importantes:**

- `noUncheckedIndexedAccess`: acceder a `array[i]` devuelve `T | undefined`. Esto previene un montón de bugs.
- `exactOptionalPropertyTypes`: distingue `prop?: string` de `prop: string | undefined`.
- `noImplicitReturns`: una función que dice devolver algo, debe devolverlo en todos los paths.

### 2.3 Configuración de ESLint

Usar **flat config** (`eslint.config.mjs`) extendiendo:

- `eslint-config-airbnb`
- `eslint-config-airbnb-typescript`
- `plugin:@typescript-eslint/recommended-type-checked`
- `plugin:react-hooks/recommended`
- `plugin:react-native/all`
- `plugin:import/recommended`
- `plugin:import/typescript`
- `plugin:jsx-a11y/recommended`
- `prettier` (al final, desactiva reglas que chocan con Prettier).

### 2.4 Configuración de Prettier

```javascript
// prettier.config.mjs
export default {
  semi: true,
  singleQuote: true,
  trailingComma: 'all',
  tabWidth: 2,
  printWidth: 100,
  arrowParens: 'always',
  bracketSpacing: true,
  endOfLine: 'lf',
};
```

---

## 3. Reglas TypeScript

### 3.1 Prohibido `any`

```typescript
// ❌ Prohibido (bloqueado por linter)
function process(data: any) { ... }

// ✅ Si es genuinamente desconocido
function process(data: unknown) {
  if (typeof data === 'string') { ... }
}

// ✅ Si tiene shape conocido, tipalo
interface ProcessInput { id: string; value: number; }
function process(data: ProcessInput) { ... }
```

### 3.2 Limitar `as` (type assertions)

`as` permite mentirle al compilador. Solo aceptable en estos casos:

1. **Después de validación con Zod** que ya garantiza el tipo.
2. **`as const`** para literales.
3. **Acceso a refs** de RN tipados (`as RefObject<View>`).
4. **Tests** donde se mockea estructura.

Cualquier otro uso requiere comentario justificándolo.

### 3.3 No usar `!` (non-null assertion)

```typescript
// ❌ Prohibido
const user = users.find(u => u.id === id)!;
user.name; // crash si no existe

// ✅ Maneja el caso
const user = users.find(u => u.id === id);
if (!user) {
  throw new Error(`User ${id} not found`);
}
user.name; // seguro
```

Excepción: configuración inicial donde el valor está garantizado por el flujo (raro, requiere comentario).

### 3.4 Preferir `unknown` sobre `any` en errores

```typescript
// ❌
catch (error: any) {
  console.log(error.message);
}

// ✅
catch (error: unknown) {
  if (error instanceof Error) {
    console.log(error.message);
  }
}
```

### 3.5 Tipos vs interfaces

- **`interface`**: shapes de objetos extensibles (props, DTOs).
- **`type`**: uniones, intersecciones, primitivas, utilities, mapeos.

```typescript
// ✅
interface User {
  id: string;
  name: string;
}

type UserStatus = 'active' | 'suspended' | 'inactive';

type UserWithStatus = User & { status: UserStatus };
```

### 3.6 Inferencia cuando es claro

```typescript
// ❌ Verboso innecesariamente
const name: string = 'Juan';
const isActive: boolean = true;

// ✅
const name = 'Juan';
const isActive = true;

// ✅ Tipado explícito cuando ayuda a la API
function getUser(id: string): Promise<User> {
  return ...;
}
```

### 3.7 Enums: preferir union types

```typescript
// ❌ Evitar enums de TS (problemas de tree-shaking, runtime overhead)
enum RentalStatus {
  Active = 'active',
  Finished = 'finished',
}

// ✅ Union de literales
type RentalStatus = 'active' | 'finished' | 'cancelled' | 'penalized';

// ✅ Si necesitas las constantes
const RentalStatus = {
  Active: 'active',
  Finished: 'finished',
} as const;
type RentalStatus = typeof RentalStatus[keyof typeof RentalStatus];
```

---

## 4. Componentes React Native

### 4.1 Functional components con hooks

**Class components prohibidos.** Sin excepciones (Error Boundaries usan librería que ya los resuelve).

### 4.2 Estructura de un componente

```typescript
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/ui/useTheme';

import type { ButtonProps } from './Button.types';

export function Button({ label, variant = 'primary', onPress, disabled }: ButtonProps) {
  const theme = useTheme();
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = () => {
    if (disabled) return;
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      style={[
        styles.base,
        styles[variant],
        isPressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
```

**Reglas:**

- **Named exports preferidos** sobre default exports (excepto en `app/` donde Expo Router los requiere).
- **Props tipadas** con interface en archivo `.types.ts` separado o inline si es < 5 props.
- **Sin lógica compleja en JSX.** Si `style={{ ... }}` tiene 5+ líneas, extraer.

### 4.3 Estilos

**Opciones permitidas:**

- **`StyleSheet.create()` de RN** — para componentes simples.
- **Restyle / Tamagui / NativeWind** — solo si se decide y se documenta una sola.

**Por defecto en MOLTECH:** `StyleSheet.create()` con valores del theme.

```typescript
// ✅
const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background.primary,
  },
});

// ❌
const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
});
```

### 4.4 Inline styles

**Permitidos solo para valores dinámicos:**

```typescript
// ✅
<View style={[styles.bar, { width: progress * 100 }]} />

// ❌
<View style={{ padding: 16, backgroundColor: '#FFF' }} />
```

### 4.5 Memoización

**No memoizar por defecto.** Solo cuando hay evidencia de necesidad.

```typescript
// ❌ Memoización gratuita
const StationCard = React.memo(({ station }: Props) => { ... });

// ✅ Cuando el componente está en una lista grande y los renders importan
const StationCard = React.memo(({ station }: Props) => { ... });
// + comentario justificando

// ✅ useMemo para cálculos costosos
const sortedStations = useMemo(
  () => stations.sort((a, b) => a.distance - b.distance),
  [stations],
);

// ❌ useMemo de cálculos baratos
const total = useMemo(() => price * quantity, [price, quantity]);
```

**Regla práctica:** Profile primero (con React DevTools Profiler), memoiza después.

### 4.6 Accesibilidad mínima obligatoria

Todo elemento interactivo debe tener:

- `accessibilityRole` (`button`, `link`, `header`, etc.).
- `accessibilityLabel` cuando el contenido visual no es texto.
- `accessibilityState` para estados (`disabled`, `selected`, `checked`).
- **Touch targets de mínimo 44x44 puntos** (iOS) / 48x48 dp (Android).

ESLint con `jsx-a11y` enforza lo enforzable. El resto va en code review.

### 4.7 Listas

- **Usar `FlashList` (Shopify)** para listas con > 10 items o con scroll. Más rápida que `FlatList`.
- **`keyExtractor` siempre** con ID del item, nunca `index`.
- **`getItemType` cuando hay tipos mixtos** (separadores, headers).

```typescript
// ✅
<FlashList
  data={stations}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <StationCard station={item} />}
  estimatedItemSize={120}
/>
```

### 4.8 Imágenes

- **`expo-image`** sobre `Image` de RN (mejor caching, formatos modernos).
- **Placeholder o blurhash** mientras carga.
- **Tamaños explícitos** siempre. Nunca confiar en aspect ratio sin definirlo.

---

## 5. Hooks personalizados

### 5.1 Reglas básicas

1. **Prefijo `use`** siempre.
2. **Verbo en imperativo** después: `useActiveRental` no `useGetActiveRental`.
3. **Un hook = un propósito.** Si hace 5 cosas, divídelo.
4. **Reglas de hooks** se enforzan con linter.

### 5.2 Estructura

```typescript
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { rentalsApi } from '@/api/endpoints/rentals.api';
import { queryKeys } from '@/queries/query-keys';

import type { Rental } from '@/types/domain/rental.types';

interface UseActiveRentalReturn {
  rental: Rental | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useActiveRental(): UseActiveRentalReturn {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.rentals.active(),
    queryFn: () => rentalsApi.getActive(),
    staleTime: 30_000,
  });

  return {
    rental: data ?? null,
    isLoading,
    error: error as Error | null,
    refetch,
  };
}
```

### 5.3 Custom hooks vs componentes

- **Hook**: lógica reutilizable sin UI.
- **Componente**: lógica reutilizable con UI.
- **Si un hook tiene su propio estado UI** (no solo data), considera si debería ser componente.

---

## 6. Servicios y lógica de negocio

### 6.1 Funciones puras cuando sea posible

```typescript
// ✅ Pura: dado el mismo input, mismo output. Sin side effects.
export function calculateRentalCost(
  durationHours: number,
  ratePerHour: number,
  discountPercentage = 0,
): number {
  const baseCost = durationHours * ratePerHour;
  const discount = baseCost * (discountPercentage / 100);
  return baseCost - discount;
}

// ❌ Impura: depende de estado externo, side effects implícitos.
let lastRentalCost = 0;
export function calculateRentalCost(durationHours: number) {
  lastRentalCost = durationHours * 5000;
  console.log('Cost calculated');
  return lastRentalCost;
}
```

### 6.2 Servicios con dependencias

Cuando un servicio necesita storage o repository, **inyectarlo** o **importarlo explícitamente**:

```typescript
// ✅ Importación explícita (más simple para nuestro caso)
import { authRepository } from '@/repositories/auth.repository';

export const authService = {
  async login(email: string, password: string) {
    const result = await authRepository.login(email, password);
    return result;
  },
};
```

### 6.3 Manejo de errores

```typescript
// ✅ Errores tipados y descriptivos
export class RentalCostCalculationError extends Error {
  constructor(message: string, public readonly context: Record<string, unknown>) {
    super(message);
    this.name = 'RentalCostCalculationError';
  }
}

export function calculateRentalCost(durationHours: number, ratePerHour: number): number {
  if (durationHours <= 0) {
    throw new RentalCostCalculationError('Duration must be positive', {
      durationHours,
      ratePerHour,
    });
  }
  // ...
}
```

---

## 7. Manejo de errores

### 7.1 Tres categorías

1. **Esperados de negocio** (saldo insuficiente, estación llena): mostrar mensaje al usuario.
2. **Técnicos recuperables** (timeout, 5xx): retry automático + feedback.
3. **Inesperados** (crash): Error Boundary + Sentry + pantalla de fallback.

### 7.2 Pattern para errores de API

```typescript
import { ApiError } from '@/api/errors';

try {
  const result = await rentalsApi.create(input);
  return result;
} catch (error) {
  if (error instanceof ApiError) {
    if (error.code === 'STATION_OFFLINE') {
      showToast('La estación no está disponible.');
      return;
    }
    if (error.code === 'PAYMENT_DECLINED') {
      navigate('/payment/declined', { reason: error.details });
      return;
    }
  }
  // Error inesperado
  Sentry.captureException(error);
  showToast('Algo salió mal. Intenta de nuevo.');
}
```

### 7.3 Error Boundaries

- Uno **global** en `app/_layout.tsx` para capturar todo lo que escape.
- **Específicos** alrededor de pantallas críticas (mapa, flujo de pago).
- Toda Error Boundary loggea a Sentry.

### 7.4 Errores en async sin await

**Prohibido fire-and-forget sin manejo:**

```typescript
// ❌
function logout() {
  authService.logout(); // si falla, ¿quién se entera?
  navigate('/login');
}

// ✅
async function logout() {
  try {
    await authService.logout();
  } catch (error) {
    Sentry.captureException(error);
  }
  // Siempre limpiar local y navegar
  await clearLocalData();
  navigate('/login');
}
```

---

## 8. Async / await

### 8.1 Preferir async/await sobre `.then()`

```typescript
// ❌
function getUser() {
  return api.getUser().then(user => user.profile).catch(err => null);
}

// ✅
async function getUser() {
  try {
    const user = await api.getUser();
    return user.profile;
  } catch {
    return null;
  }
}
```

### 8.2 Paralelización con `Promise.all`

```typescript
// ❌ Secuencial innecesario
const user = await api.getUser();
const stations = await api.getStations();
const rentals = await api.getRentals();

// ✅ Paralelo
const [user, stations, rentals] = await Promise.all([
  api.getUser(),
  api.getStations(),
  api.getRentals(),
]);
```

### 8.3 Cuando un fallo no debe abortar

```typescript
// Si fallar uno NO debe abortar los otros:
const [user, stations, rentals] = await Promise.allSettled([
  api.getUser(),
  api.getStations(),
  api.getRentals(),
]);
```

---

## 9. Comentarios y documentación

### 9.1 Reglas

1. **Código autoexplicativo > comentarios.** Si necesitas comentar qué hace, considera renombrar.
2. **Comenta el por qué, no el qué.** El código dice qué; el comentario dice por qué.
3. **JSDoc para APIs públicas** (servicios, hooks, utilidades exportadas).
4. **TODO con contexto** o no se usa.

### 9.2 Buenos comentarios

```typescript
// Cobramos al final del alquiler, no al inicio, porque la duración real puede
// diferir de la estimada. La pasarela retiene una autorización al inicio
// (pre-auth) y captura el monto final cuando se finaliza.
async function finalizeRental(rentalId: string) { ... }

// HACK: react-native-maps en Android no respeta padding del mapa cuando hay
// keyboard abierto. Workaround: forzar resize manual.
// Tracking: https://github.com/react-native-maps/react-native-maps/issues/XXXX
useEffect(() => { ... }, [keyboardVisible]);
```

### 9.3 Malos comentarios

```typescript
// ❌ Obvio
// Incrementa el contador
counter++;

// ❌ Desactualizable
// Devuelve la suma de los items (puede no ser cierto en el futuro)
function calculate(items: Item[]) { ... }

// ❌ TODO sin contexto
// TODO: arreglar
function broken() { ... }
```

### 9.4 JSDoc para APIs públicas

```typescript
/**
 * Calcula el costo total de un alquiler aplicando descuentos.
 *
 * @param durationHours - Duración en horas (debe ser > 0).
 * @param ratePerHour - Tarifa por hora en COP.
 * @param discountPercentage - Porcentaje de descuento (0-100). Default: 0.
 * @returns Costo total en COP.
 * @throws {RentalCostCalculationError} Si la duración no es positiva.
 *
 * @example
 * calculateRentalCost(3, 5000, 10) // 13500
 */
export function calculateRentalCost(...) { ... }
```

---

## 10. Testing

### 10.1 Pirámide

- **70% Unit** (Jest): servicios, validadores, utilities, hooks puros.
- **20% Component** (React Native Testing Library): componentes con interacción.
- **10% E2E** (Maestro): flujos críticos.

### 10.2 Reglas

- **Tests viven junto al código** (`Componente.test.tsx`), excepto E2E que viven en `tests/`.
- **Naming:** `describe('NombreCosa', () => { it('hace X cuando Y', () => {}) })`.
- **AAA:** Arrange, Act, Assert. Separados visualmente.
- **No tests de implementación.** Testea el comportamiento observable.
- **Toda lógica de pago tiene tests obligatorios.**

### 10.3 Coverage

- Mínimo global: **70%**.
- `services/`: **80%**.
- `validators/`: **90%**.
- `utils/`: **80%**.

Coverage NO es métrica de calidad por sí sola, pero sí es un piso.

### 10.4 Mocks

- Usar `jest.mock()` para módulos.
- **Evitar** mocks profundos. Si un test requiere mockear 5 cosas, repensar el diseño.
- **No mockear lo que estás testeando.** Mockea sus dependencias.

---

## 11. Commits y Git

### 11.1 Conventional Commits

Formato:

```
<type>(<scope>): <subject>

<body opcional>

<footer opcional>
```

### 11.2 Types permitidos

| Type | Cuándo |
|---|---|
| `feat` | Nueva funcionalidad para el usuario. |
| `fix` | Bug fix. |
| `chore` | Cambios de tooling, deps, config (sin afectar runtime). |
| `docs` | Solo documentación. |
| `style` | Formato, espacios, sin cambio de lógica. |
| `refactor` | Cambio de código sin cambiar comportamiento. |
| `perf` | Mejora de performance. |
| `test` | Agregar o ajustar tests. |
| `build` | Build system o dependencias. |
| `ci` | CI/CD config. |
| `revert` | Revertir commit anterior. |

### 11.3 Scope

Opcional pero recomendado. Ejemplos:

- `auth`, `rental`, `payment`, `ui`, `api`, `theme`, `i18n`.
- Si el cambio toca varias áreas, omite scope.

### 11.4 Subject

- **Imperativo, presente**: "add X", no "added X" o "adds X".
- **Sin punto final.**
- **Máximo 72 caracteres.**
- **Minúscula al inicio** (excepto siglas/nombres propios).

### 11.5 Ejemplos

```
feat(auth): add Apple Sign-In support

Implements Sign in with Apple flow for iOS as required by App Store
guideline 4.8 when other social logins are present.

Closes #42
```

```
fix(rental): prevent double-charge on retry
```

```
chore: bump expo to SDK 52
```

```
refactor(api): extract error normalization into interceptor
```

### 11.6 Breaking changes

```
feat(api)!: change rental response shape

BREAKING CHANGE: rental.duration is now an object {hours, minutes}
instead of decimal hours. All consumers must update.
```

### 11.7 Validación automática

- **Commitlint** valida formato en pre-commit hook.
- Commits no conformes son rechazados localmente.

---

## 12. Branches y PRs

### 12.1 Branches

| Tipo | Patrón | Ejemplo |
|---|---|---|
| Feature | `feat/<descripcion>` | `feat/social-login` |
| Bug fix | `fix/<descripcion>` | `fix/rental-double-charge` |
| Hotfix | `hotfix/<descripcion>` | `hotfix/auth-crash` |
| Refactor | `refactor/<descripcion>` | `refactor/api-client` |
| Chore | `chore/<descripcion>` | `chore/upgrade-expo` |

### 12.2 Pull Requests

**Plantilla recomendada (`.github/PULL_REQUEST_TEMPLATE.md`):**

```markdown
## Qué cambió

<!-- Descripción breve. Si es complejo, contexto. -->

## Por qué

<!-- Motivación. Link al ticket si aplica. -->

## Cómo se probó

<!-- Pasos manuales. Tests automáticos agregados. -->

## Screenshots / videos

<!-- Si afecta UI. -->

## Checklist

- [ ] Tests agregados/actualizados.
- [ ] Documentación actualizada si aplica.
- [ ] No hay `console.log` ni `TODO` sin contexto.
- [ ] ESLint y TS pasan localmente.
- [ ] Cambios revisados con `git diff` antes de pushear.
```

### 12.3 Reglas de PR

- **Máximo 400 líneas cambiadas** (objetivo, no rígido). PRs grandes son más difíciles de revisar.
- **Un PR = un propósito.** No mezclar feature + refactor + fix.
- **Squash merge** por defecto. La rama se borra al merge.
- **Mínimo 1 reviewer aprobando** antes de merge.
- **CI verde** obligatorio.

---

## 13. Pre-commit hooks

Configurados con Husky + lint-staged.

### 13.1 Pre-commit

Ejecuta en archivos staged:

1. **Prettier** (formato).
2. **ESLint** (`--fix` automático).
3. **TypeScript** check (sin emitir).
4. **Tests relacionados** (con `jest --findRelatedTests`).

Si algo falla, el commit se rechaza.

### 13.2 Commit-msg

**Commitlint** valida que el mensaje cumpla Conventional Commits.

### 13.3 Pre-push (opcional)

- Tests completos.
- Type check completo.

Esto puede ser lento; se puede mover a CI únicamente.

---

## 14. Variables y constantes

### 14.1 Cuándo extraer a constante

- **Strings que se usan en > 1 lugar.**
- **Números mágicos.**
- **Configuraciones.**

```typescript
// ❌
if (rental.duration > 24) { ... }

// ✅
const MAX_RENTAL_HOURS = 24;
if (rental.duration > MAX_RENTAL_HOURS) { ... }
```

### 14.2 `const` por defecto

```typescript
// ✅ const siempre que no muta
const user = getUser();
const items = [...list, newItem];

// let solo cuando muta
let count = 0;
items.forEach(() => count++);
```

### 14.3 Nunca `var`

ESLint lo bloquea.

---

## 15. Funciones

### 15.1 Tamaño

- **Una función = una responsabilidad.**
- **Idealmente < 30 líneas.** Si excede, pregúntate si está haciendo demasiado.
- **Máximo 4 parámetros.** Más → usar objeto.

```typescript
// ❌
function createRental(userId, stationId, powerBankId, hours, methodId, couponId) { ... }

// ✅
interface CreateRentalInput {
  userId: string;
  stationId: string;
  powerBankId: string;
  durationHours: number;
  paymentMethodId: string;
  couponId?: string;
}
function createRental(input: CreateRentalInput) { ... }
```

### 15.2 Early returns

```typescript
// ❌ Anidación profunda
function process(user) {
  if (user) {
    if (user.isActive) {
      if (user.hasSubscription) {
        return doStuff(user);
      }
    }
  }
  return null;
}

// ✅ Early returns
function process(user) {
  if (!user) return null;
  if (!user.isActive) return null;
  if (!user.hasSubscription) return null;
  return doStuff(user);
}
```

---

## 16. Strings y formato

### 16.1 Comillas

- **Simples (`'`)** para strings.
- **Backticks (`` ` ``)** para template literals.
- **Dobles (`"`)** solo en JSX props.

### 16.2 Template literals

```typescript
// ✅
const message = `Hola ${name}, tu alquiler termina en ${minutes} minutos.`;

// ❌
const message = 'Hola ' + name + ', tu alquiler termina en ' + minutes + ' minutos.';
```

### 16.3 i18n obligatorio

Strings visibles al usuario **siempre** vía `t()`. Linter lo enforza con `eslint-plugin-i18n-json`.

```typescript
// ❌
<Text>Iniciar alquiler</Text>

// ✅
<Text>{t('rental.start.cta')}</Text>
```

---

## 17. Logs en producción

### 17.1 Prohibido `console.log` en producción

ESLint con `no-console` lo bloquea.

```typescript
// ❌
console.log('User logged in', user);

// ✅
import { logger } from '@/utils/logger';
logger.info('User logged in', { userId: user.id }); // sin PII
```

### 17.2 Logger con scrubbing

El wrapper de logger remueve PII automáticamente. Ver `SECURITY.md` sección 10.

---

## 18. Manejo de fechas

### 18.1 Librería: `date-fns`

No usar `moment.js` (legacy, pesado). No usar `Date` nativo para operaciones complejas.

```typescript
import { format, addHours, differenceInMinutes } from 'date-fns';
import { es } from 'date-fns/locale';

const startDate = new Date(rental.horaInicio);
const endDate = addHours(startDate, rental.duracionHorasEstimada);
const formatted = format(startDate, "PPpp", { locale: es });
```

### 18.2 Timezones

- **Servidor envía ISO 8601 con timezone** (siempre).
- **Cliente parsea como Date** y formatea con timezone local del dispositivo.
- **Para mostrar:** usar timezone local.
- **Para enviar al backend:** ISO 8601 con timezone.

---

## 19. Reglas para Claude y para el equipo

1. **Antes de escribir código nuevo, busca si existe algo similar.**
2. **TypeScript estricto sin excepciones.** No `any`, no `!`, `as` justificado.
3. **Tests acompañan al código.** Lógica sin test = PR rechazado.
4. **Sigue las reglas de import.** Linter te avisa, atiéndelo.
5. **Commits siguen Conventional Commits.** Commitlint te avisa.
6. **Antes de pushear, revisa con `git diff`.** Asegúrate de no estar enviando `console.log` o secretos.
7. **Si una regla parece molesta, no la apagues.** Pregunta o propón cambio al documento.
8. **Si dudas, busca el patrón en código existente y replícalo.** Consistencia > brillantez personal.

---

## 20. Cuándo este documento puede cambiar

- **Cambio de stack** (ej: migrar de StyleSheet a Tamagui).
- **Lección aprendida** que justifica nueva regla.
- **Herramienta nueva** que mejora flujo (ej: Biome reemplazando ESLint+Prettier).
- **Decisión de equipo** documentada en RFC.

Cambios requieren PR aparte. **No se modifica este documento "de paso" en otro PR.**

---

## 21. Documentos relacionados

- `ARCHITECTURE.md` — Arquitectura por capas.
- `PROJECT_STRUCTURE.md` — Estructura de carpetas y naming de archivos.
- `SECURITY.md` — Reglas de seguridad.
- `API_CONTRACT.md` — Contrato del API.
- `TESTING_STRATEGY.md` (próximo) — Pirámide y patrones de testing.

---

**Versión:** 1.0
**Última actualización:** Por ajustar al primer commit.
**Owner:** Equipo MOLTECH.
