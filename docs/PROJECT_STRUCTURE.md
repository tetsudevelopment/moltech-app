# PROJECT_STRUCTURE.md — MOLTECH Mobile App

> Documento operativo de estructura de carpetas y convenciones de naming.
> Complementa `ARCHITECTURE.md`: aquí está el **mapa físico** de archivos; allá está el **modelo conceptual** de capas.
> Si una decisión de estructura choca con `ARCHITECTURE.md`, gana `ARCHITECTURE.md`.

---

## 1. Filosofía

### 1.1 Híbrido: feature-based + layer-based

- **`app/`** está organizado por **feature** (porque Expo Router lo requiere y porque tiene sentido para navegación).
- **`src/`** está organizado por **capa** (Presentation/Domain/Data) porque eso refleja la arquitectura.

Esta es una decisión consciente. Algunos proyectos hacen 100% feature-based (cada feature tiene su `api/`, `services/`, `components/`). Lo evitamos porque:

- Las features de MOLTECH comparten mucho (auth se usa en todas, pagos se usa en alquiler, etc.).
- Layer-based hace evidente la separación de responsabilidades a nivel de carpeta.
- Es más fácil enforzar reglas de import por capa.

### 1.2 Reglas inviolables

1. **Una sola fuente de verdad por concepto.** Si un tipo `User` se usa en 5 archivos, vive en UN solo lugar.
2. **No hay "carpeta basura".** Si no sabes dónde va algo, **no lo metas en `utils/`**. Pregunta o documenta una decisión nueva.
3. **Cada archivo cumple un propósito.** Si un archivo tiene 800 líneas y hace 6 cosas, está mal.
4. **Imports siguen la jerarquía de capas.** ESLint lo enforza (ver `CODING_STANDARDS.md`).

---

## 2. Vista global

```
moltech-mobile/
├── app/                    # Expo Router — pantallas (feature-based)
├── src/                    # Código compartido (layer-based)
├── assets/                 # Recursos estáticos
├── tests/                  # Tests E2E (Maestro)
├── .vscode/                # Config recomendada del editor
├── .husky/                 # Git hooks
├── .env.example            # Template de variables (sin valores reales)
├── app.config.ts           # Configuración dinámica de Expo
├── eas.json                # Profiles de build EAS
├── tsconfig.json           # Config TypeScript estricta
├── eslint.config.mjs       # ESLint flat config
├── prettier.config.mjs     # Prettier
├── jest.config.ts          # Jest
├── babel.config.js         # Babel
├── metro.config.js         # Metro bundler
└── package.json
```

---

## 3. `app/` — Pantallas (Expo Router)

Expo Router usa file-based routing. Cada archivo en `app/` es una ruta. Convenciones específicas:

### 3.1 Estructura

```
app/
├── _layout.tsx                    # Root layout: providers, fuentes, splash
├── index.tsx                      # Pantalla raíz (redirect según sesión)
├── +not-found.tsx                 # 404
├── +html.tsx                      # (solo si soportamos web)
│
├── (auth)/                        # Grupo: rutas no autenticadas
│   ├── _layout.tsx                # Layout del grupo (redirect si hay sesión)
│   ├── login.tsx
│   ├── register.tsx
│   ├── verify-email.tsx
│   ├── verify-phone.tsx
│   └── forgot-password.tsx
│
├── (app)/                         # Grupo: rutas autenticadas
│   ├── _layout.tsx                # Layout del grupo (redirect si no hay sesión)
│   │
│   ├── (tabs)/                    # Sub-grupo: tabs principales
│   │   ├── _layout.tsx            # Tab navigator
│   │   ├── home.tsx               # Mapa de estaciones
│   │   ├── rentals.tsx            # Mis alquileres
│   │   └── profile.tsx
│   │
│   ├── stations/
│   │   └── [id].tsx               # Ruta dinámica: /stations/<id>
│   │
│   ├── rental/
│   │   ├── start.tsx              # Inicio de alquiler
│   │   ├── active.tsx             # Alquiler en curso
│   │   ├── complete.tsx           # Confirmación de finalización
│   │   └── history.tsx
│   │
│   ├── payment/
│   │   ├── methods.tsx            # Lista de métodos de pago
│   │   ├── add.tsx                # Agregar método
│   │   └── history.tsx
│   │
│   ├── settings/
│   │   ├── index.tsx              # Settings principal
│   │   ├── account.tsx
│   │   ├── security.tsx
│   │   ├── notifications.tsx
│   │   └── delete-account.tsx
│   │
│   └── modal/                     # Modals (presentación modal)
│       ├── qr-scanner.tsx
│       └── biometric-prompt.tsx
│
└── webview.tsx                    # Para checkout de pasarela si es por redirect
```

### 3.2 Convenciones de Expo Router

| Patrón | Significado |
|---|---|
| `nombre.tsx` | Ruta `/nombre`. |
| `[param].tsx` | Ruta dinámica con parámetro. |
| `[...catchAll].tsx` | Catch-all. |
| `(grupo)/` | Grupo sin afectar URL. Sirve para layouts compartidos. |
| `_layout.tsx` | Layout que envuelve a las rutas hermanas. |
| `+not-found.tsx` | 404 personalizado. |
| `+html.tsx` | HTML root (solo web). |

### 3.3 Reglas para archivos en `app/`

- **Componentes en `app/` son `screens`.** No deben contener lógica reutilizable. Toda lógica reutilizable vive en `src/`.
- **Tamaño máximo recomendado: 150 líneas.** Si crece, extrae lógica a hooks (`src/hooks/business/`) o componentes (`src/components/`).
- **Nombre del default export:** `<NombreScreen>`. Ejemplo: `LoginScreen`, `StationsListScreen`.
- **Sin lógica de fetch directa.** Las pantallas consumen hooks de `src/queries/` o `src/hooks/`.

---

## 4. `src/` — Código compartido (layer-based)

```
src/
├── api/                  # DATA: clientes HTTP
├── repositories/         # DATA: combinan API + storage
├── storage/              # DATA: wrappers SecureStore/MMKV
├── services/             # DOMAIN: lógica de negocio (Use Cases)
├── validators/           # DOMAIN: schemas Zod
├── stores/               # PRESENTATION: Zustand
├── queries/              # PRESENTATION: TanStack Query hooks
├── components/           # PRESENTATION: componentes UI
├── hooks/                # PRESENTATION: hooks personalizados
├── types/                # Tipos compartidos
├── constants/            # Constantes
├── theme/                # Design tokens
├── utils/                # Utilidades puras
├── i18n/                 # Internacionalización
├── mocks/                # MSW mocks (solo dev)
└── config/               # Config de runtime
```

### 4.1 `src/api/` — Clientes HTTP (capa Data)

```
src/api/
├── client.ts                      # Instancia única de Axios + interceptors
├── errors.ts                      # Mapeo de errores HTTP a ApiError
├── types.ts                       # Tipos compartidos del API (envelope, etc.)
└── endpoints/
    ├── auth.api.ts
    ├── users.api.ts
    ├── stations.api.ts
    ├── rentals.api.ts
    ├── payment-methods.api.ts
    ├── payments.api.ts
    ├── coupons.api.ts
    ├── notifications.api.ts
    └── system.api.ts
```

**Reglas:**

- **Una sola instancia de Axios.** Toda llamada HTTP pasa por `client.ts`.
- Cada archivo en `endpoints/` exporta funciones puras: `loginUser(data)`, `getStations(filters)`.
- **Las funciones devuelven `data` ya desenvuelta del envelope.** El interceptor desenvuelve y maneja errores.
- **Las funciones validan la respuesta con Zod** antes de devolverla. Si no pasa, lanzan `ApiError`.
- **Sin lógica de negocio.** Solo HTTP + parsing + validación.

### 4.2 `src/repositories/` — Repositorios

```
src/repositories/
├── auth.repository.ts             # Coordina API auth + SecureStore
└── user.repository.ts             # Coordina API user + cache local
```

**Cuándo usar repository vs llamar al API directo:**

- **Usa repository** cuando el flujo combina API + storage local (ej: login que guarda tokens).
- **Llama al API directo** desde `queries/` cuando es lectura simple cacheada por TanStack Query.

### 4.3 `src/storage/` — Wrappers de storage

```
src/storage/
├── secure.ts                      # Wrapper de Expo SecureStore
├── cache.ts                       # Wrapper de MMKV
├── encrypted-cache.ts             # Wrapper de MMKV cifrado (PII)
└── keys.ts                        # Constantes de claves de storage
```

**Reglas:**

- **Un wrapper por tipo de storage.** Toda lectura/escritura pasa por wrapper.
- **Sin claves hardcodeadas en componentes.** Toda clave vive en `keys.ts`.
- **Tipado fuerte:** los wrappers exponen métodos tipados (`getToken(): Promise<string | null>`), no `get(key: string): any`.

### 4.4 `src/services/` — Lógica de negocio (Use Cases)

```
src/services/
├── auth.service.ts                # login, register, refreshToken, logout
├── rental.service.ts              # calculateCost, validateRentalStart
├── payment.service.ts             # validatePaymentMethod, processPayment
├── coupon.service.ts              # validateCoupon, applyDiscount
├── biometric.service.ts           # checkAvailability, authenticate
└── version.service.ts             # checkAppVersion, isUpdateRequired
```

**Reglas:**

- **Funciones puras cuando sea posible.** Sin estado mutable propio.
- **No importan de `react-native` ni de `expo-*`** (excepto `expo-local-authentication` en `biometric.service`, que es excepción justificada).
- **No tocan UI.** No abren modales, no navegan, no muestran toasts. Eso es responsabilidad de quien los llama.
- **Testeables sin RN.** Cada servicio debe poder ser testeado en Node puro.

### 4.5 `src/validators/` — Schemas Zod

```
src/validators/
├── common.schema.ts               # UUID, email, phone, etc. (compartidos)
├── auth.schema.ts
├── user.schema.ts
├── station.schema.ts
├── rental.schema.ts
├── payment.schema.ts
├── coupon.schema.ts
└── notification.schema.ts
```

**Reglas:**

- **Schemas son la fuente de verdad de los tipos.** Los tipos TS se infieren con `z.infer<typeof Schema>`.
- **Tres tipos de schemas por entidad:**
  - `XxxSchema` — la entidad como existe en el dominio.
  - `XxxCreateInputSchema` — datos para crear.
  - `XxxUpdateInputSchema` — datos para actualizar.
- **Mensajes de error en español por defecto** (vía `errorMap`).

### 4.6 `src/stores/` — Zustand

```
src/stores/
├── auth.store.ts                  # Sesión activa, datos del usuario
├── rental-flow.store.ts           # Estado temporal del flujo de alquiler
└── ui.store.ts                    # Tema, idioma, banners
```

**Reglas:**

- **Stores pequeños y específicos.** No hay un megastore.
- **Persistencia explícita.** Solo lo que debe sobrevivir al cierre se persiste, y nunca tokens (esos van a SecureStore).
- **Selectors fuera del store cuando sea complejo.** Ej: `useActiveRental()` en `hooks/business/`.

### 4.7 `src/queries/` — TanStack Query hooks

```
src/queries/
├── query-client.ts                # Instancia de QueryClient
├── query-keys.ts                  # Factory de query keys (centralizado)
├── auth.queries.ts
├── user.queries.ts
├── stations.queries.ts
├── rentals.queries.ts
├── payment-methods.queries.ts
├── payments.queries.ts
├── coupons.queries.ts
└── notifications.queries.ts
```

**Reglas:**

- **Cada archivo exporta hooks `useXxx()` y `useXxxMutation()`.**
- **Query keys siempre desde `query-keys.ts`.** Nunca strings sueltos.
- **`staleTime` y `gcTime` configurados explícitamente** por query, no por defecto.
- **Mutations invalidan queries relacionadas** explícitamente.

**Patrón de query key factory:**

```typescript
// query-keys.ts
export const queryKeys = {
  rentals: {
    all: ['rentals'] as const,
    lists: () => [...queryKeys.rentals.all, 'list'] as const,
    active: (userId: string) => [...queryKeys.rentals.all, 'active', userId] as const,
    detail: (id: string) => [...queryKeys.rentals.all, 'detail', id] as const,
  },
};
```

### 4.8 `src/components/` — Componentes

```
src/components/
├── ui/                            # Design system (sin lógica de negocio)
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   ├── Button.types.ts
│   │   └── index.ts
│   ├── Input/
│   ├── Card/
│   ├── Modal/
│   ├── Toast/
│   ├── Spinner/
│   ├── Avatar/
│   └── ...
│
├── forms/                         # Composiciones con react-hook-form
│   ├── LoginForm/
│   ├── RegisterForm/
│   └── PaymentMethodForm/
│
├── domain/                        # Específicos de MOLTECH
│   ├── StationCard/
│   ├── StationMap/
│   ├── PowerBankBattery/
│   ├── RentalTimer/
│   ├── RentalSummary/
│   └── PaymentMethodPicker/
│
└── layout/                        # Headers, containers, scaffolds
    ├── Screen/
    ├── Header/
    ├── EmptyState/
    └── ErrorBoundary/
```

**Convención de carpeta por componente:**

Cada componente vive en su propia carpeta con:
- `Componente.tsx` — implementación.
- `Componente.test.tsx` — tests.
- `Componente.types.ts` — tipos (props, variantes). Si son pocos, pueden ir inline en `.tsx`.
- `index.ts` — re-exporta. Permite imports limpios: `import { Button } from '@/components/ui/Button'`.

**Cuándo NO usar carpeta dedicada:**

Componentes muy pequeños (< 50 líneas, sin tests propios, sin tipos complejos) pueden ir como archivo plano: `src/components/ui/Divider.tsx`. Pero la regla por defecto es carpeta.

### 4.9 `src/hooks/` — Hooks personalizados

```
src/hooks/
├── ui/                            # Sin lógica de negocio
│   ├── useKeyboard.ts
│   ├── useDebounce.ts
│   ├── useAppState.ts
│   ├── useTheme.ts
│   └── useSafeAreaPadding.ts
│
└── business/                      # Combinan stores + queries + servicios
    ├── useActiveRental.ts
    ├── useNearbyStations.ts
    ├── useBiometricAuth.ts
    └── usePaymentFlow.ts
```

**Reglas:**

- **`hooks/ui/` no sabe del negocio.** Reusables fuera de MOLTECH si fuera necesario.
- **`hooks/business/` actúan como ViewModels** (patrón MVVM dentro del Layered).
- Naming: prefijo `use` siempre. Verbo en imperativo: `useActiveRental`, no `useGetActiveRental`.

### 4.10 `src/types/` — Tipos compartidos

```
src/types/
├── domain/                        # Tipos de negocio
│   ├── user.types.ts
│   ├── station.types.ts
│   ├── rental.types.ts
│   └── payment.types.ts
│
├── dto/                           # Tipos del wire (request/response)
│   ├── auth.dto.ts
│   ├── rental.dto.ts
│   └── payment.dto.ts
│
├── api.types.ts                   # ApiError, Envelope, Pagination
└── env.d.ts                       # Tipado de variables EXPO_PUBLIC_*
```

**Regla clave:** la mayoría de tipos NO viven aquí. Viven inferidos desde Zod schemas en `src/validators/`. Esta carpeta es para tipos que **no** salen de un schema (ej: `ApiError`, tipos de utilidad).

### 4.11 `src/constants/` — Constantes

```
src/constants/
├── business/                      # Reglas de negocio
│   ├── rental.ts                  # Duraciones mínimas, límites
│   ├── payment.ts                 # Tarifas mínimas, monedas soportadas
│   └── validation.ts              # Reglas de password, etc.
│
└── config/                        # Config no sensible
    ├── api.ts                     # Base URLs, timeouts
    ├── storage.ts                 # Claves de SecureStore/MMKV
    └── app.ts                     # App version, esquema de deep links
```

**Reglas:**

- **Nunca strings mágicos en componentes.** Si aparece `"5000"` o `"COP"`, va a una constante con nombre.
- **Constantes de negocio en `business/`**, configurables si la app crece. Constantes técnicas en `config/`.

### 4.12 `src/theme/` — Design tokens

```
src/theme/
├── colors.ts                      # Paleta, semánticos, modo claro/oscuro
├── typography.ts                  # Familias, tamaños, line heights
├── spacing.ts                     # Spacing scale (4, 8, 12, 16, 24, 32, ...)
├── radii.ts                       # Border radius (sm, md, lg, full)
├── shadows.ts                     # Sombras por plataforma
├── opacity.ts                     # Niveles de opacidad
├── animations.ts                  # Duraciones, easings
└── index.ts                       # Theme combinado, tipo Theme
```

**Reglas:**

- **Tokens son la fuente de verdad.** Nunca colores hardcodeados (`#FF0000`) en componentes. Siempre vía theme.
- **Nombres semánticos sobre nombres descriptivos.** `colors.background.primary` es mejor que `colors.white`.
- Esta carpeta es la que se sincroniza con Figma (ver `DESIGN_SYSTEM.md` futuro).

### 4.13 `src/utils/` — Utilidades

```
src/utils/
├── formatters/
│   ├── currency.ts                # formatCurrency, parseCurrency
│   ├── date.ts                    # formatDate, formatRelative
│   ├── phone.ts                   # formatPhone, normalizePhone
│   └── distance.ts                # formatKm
│
├── validators/                    # Validaciones puras (no Zod)
│   ├── card.ts                    # luhn check, etc.
│   └── geo.ts                     # haversine, etc.
│
├── crypto/
│   └── uuid.ts                    # generateUuid, isValidUuid
│
├── logger.ts                      # Logger con niveles + scrubbing
├── analytics.ts                   # Wrapper de eventos
└── scrub.ts                       # Remueve PII para logs
```

**Reglas:**

- **Funciones puras, sin estado.** Si necesita estado, no es util — es servicio o hook.
- **Sin dependencias de RN cuando sea posible.** Testeables en Node.
- **Una utilidad por concepto.** No `helpers.ts` con 30 funciones random.

### 4.14 `src/i18n/` — Internacionalización

```
src/i18n/
├── index.ts                       # Init de i18next
├── locales/
│   ├── es-CO/
│   │   ├── common.json
│   │   ├── auth.json
│   │   ├── rental.json
│   │   ├── payment.json
│   │   └── errors.json
│   └── en-US/
│       └── ... (mismo)
└── types.ts                       # Tipado de claves de traducción
```

**Reglas:**

- **Un namespace por feature.**
- **Claves descriptivas, no numéricas.** `auth.login.title` en lugar de `auth.login.string1`.
- **Strings prohibidos hardcoded en componentes.** Linter lo enforza.

### 4.15 `src/mocks/` — MSW mocks (desarrollo)

```
src/mocks/
├── browser.ts                     # Setup MSW worker
├── handlers/
│   ├── auth.handlers.ts
│   ├── stations.handlers.ts
│   └── ...
├── factories/                     # Generadores de datos consistentes
│   ├── user.factory.ts
│   ├── station.factory.ts
│   └── rental.factory.ts
└── data/                          # Datasets de prueba
    └── stations-bogota.json
```

**Reglas:**

- **Solo activo en `__DEV__`.** Producción no incluye este código.
- **Respuestas mock cumplen el contrato del API.** Validadas con los mismos schemas.
- **Sin datos reales de personas.** Datos inventados con generador.

### 4.16 `src/config/` — Configuración runtime

```
src/config/
├── env.ts                         # Validación y exposición de env vars
├── feature-flags.ts               # Flags para features
└── runtime.ts                     # Config que cambia por ambiente
```

---

## 5. `assets/` — Recursos estáticos

```
assets/
├── images/
│   ├── icons/                     # Iconos custom (no de librerías)
│   ├── illustrations/
│   ├── logos/
│   └── splash/
├── fonts/
│   ├── Inter-Regular.ttf
│   ├── Inter-Medium.ttf
│   ├── Inter-SemiBold.ttf
│   └── Inter-Bold.ttf
└── lottie/
    ├── loading.json
    └── success.json
```

**Reglas:**

- **PNGs solo en alta densidad** (`@3x` mínimo) para evitar reescalado.
- **SVGs preferidos** sobre PNG cuando sea posible (más nítidos, menos peso).
- **Fuentes cargadas en `_layout.tsx` raíz** con `expo-font`.

---

## 6. `tests/` — Tests E2E

```
tests/
├── flows/
│   ├── auth-login.yaml            # Maestro flow
│   ├── rental-complete.yaml
│   └── payment-add-method.yaml
└── helpers/
```

**Reglas:**

- **Solo tests E2E aquí.** Unit y component tests viven junto al archivo (`Componente.test.tsx`).
- **Maestro como herramienta principal.** Detox como alternativa si Maestro no alcanza.

---

## 7. Configuración raíz

### 7.1 Archivos críticos

| Archivo | Propósito |
|---|---|
| `app.config.ts` | Config dinámica de Expo (no `app.json`). Permite usar variables de entorno y lógica condicional. |
| `eas.json` | Profiles de build (`development`, `preview`, `production`). |
| `tsconfig.json` | TypeScript estricto, paths con `@/...`. |
| `eslint.config.mjs` | ESLint flat config (Airbnb + adiciones). |
| `prettier.config.mjs` | Prettier config. |
| `jest.config.ts` | Jest + RNTL setup. |
| `babel.config.js` | Babel + plugins (alias paths, reanimated, etc.). |
| `metro.config.js` | Metro bundler config. |
| `.env.example` | Template sin valores reales. Commiteado. |
| `.env.local` | Valores reales. **NO commiteado.** |

### 7.2 Path aliases

`tsconfig.json` configurado con:

```json
{
  "paths": {
    "@/*": ["./src/*"],
    "@app/*": ["./app/*"],
    "@assets/*": ["./assets/*"]
  }
}
```

**Imports siempre absolutos:**

```typescript
// ✅ Bien
import { Button } from '@/components/ui/Button';

// ❌ Mal
import { Button } from '../../../components/ui/Button';
```

---

## 8. Convenciones de naming

### 8.1 Archivos

| Tipo | Convención | Ejemplo |
|---|---|---|
| Componente React | PascalCase | `StationCard.tsx` |
| Hook | camelCase con prefijo `use` | `useActiveRental.ts` |
| Servicio | camelCase con sufijo `.service` | `auth.service.ts` |
| Schema Zod | camelCase con sufijo `.schema` | `rental.schema.ts` |
| Cliente API | camelCase con sufijo `.api` | `stations.api.ts` |
| Store Zustand | camelCase con sufijo `.store` | `auth.store.ts` |
| Queries | camelCase con sufijo `.queries` | `rentals.queries.ts` |
| Tipos | camelCase con sufijo `.types` | `payment.types.ts` |
| DTO | camelCase con sufijo `.dto` | `rental.dto.ts` |
| Utility | camelCase | `formatCurrency.ts` |
| Constante module | camelCase | `rental.ts` (en `constants/`) |
| Test | igual al archivo + `.test` | `StationCard.test.tsx` |

### 8.2 Carpetas

- **kebab-case** o **camelCase** consistente. Preferimos kebab-case para carpetas con varias palabras (`payment-methods/`).
- **Plurales para colecciones de archivos similares** (`endpoints/`, `factories/`).
- **Singulares para conceptos únicos** (`storage/`, `theme/`, `i18n/`).

### 8.3 Variables y funciones

- **camelCase** para variables y funciones.
- **PascalCase** para tipos, interfaces, componentes, clases.
- **SCREAMING_SNAKE_CASE** para constantes globales (`MAX_RENTAL_HOURS`, `API_BASE_URL`).

### 8.4 Booleanos

Prefijos descriptivos: `is`, `has`, `can`, `should`, `will`.

```typescript
const isLoading = true;          // ✅
const hasError = false;          // ✅
const canSubmit = true;          // ✅
const shouldRefresh = false;     // ✅

const loading = true;            // ❌ ambiguo
const error = false;             // ❌ ¿es un error o tiene un error?
```

### 8.5 Eventos / handlers

- **Prop:** `onXxx` (`onPress`, `onSubmit`, `onChange`).
- **Handler interno:** `handleXxx` (`handlePress`, `handleSubmit`).

```typescript
function StationCard({ onPress }: Props) {
  const handlePress = () => {
    // lógica
    onPress?.();
  };
  return <Pressable onPress={handlePress} />;
}
```

### 8.6 Tipos e interfaces

- **`interface` para shapes de objetos extensibles** (props de componentes, DTOs).
- **`type` para uniones, intersecciones, primitivas, utilities.**
- **NO prefijos** tipo `IUser` o `TUser`. Solo `User`.

```typescript
// ✅ Bien
interface ButtonProps {
  label: string;
  onPress: () => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

// ❌ Mal
interface IButtonProps { ... }
type TStatus = 'idle' | ...;
```

---

## 9. Imports

### 9.1 Orden

ESLint enforza este orden con `eslint-plugin-import`:

1. Built-ins de Node (raros en RN).
2. Librerías externas (`react`, `react-native`, `expo-*`, etc.).
3. Internas con alias (`@/...`, `@app/...`).
4. Relativas (`./...`, `../...`) — solo dentro del mismo módulo/carpeta.
5. Tipos (`import type`).
6. Estilos / assets.

Cada grupo separado por una línea en blanco.

### 9.2 Imports prohibidos por capa

ESLint con `eslint-plugin-boundaries` enforza:

| Desde | Puede importar de | NO puede importar de |
|---|---|---|
| `app/` | `src/components`, `src/hooks`, `src/queries`, `src/stores`, `src/types`, `src/theme`, `src/i18n`, `src/utils` | `src/api`, `src/storage`, `src/repositories` (acceso indirecto vía queries/services) |
| `src/components/` | `src/hooks/ui`, `src/theme`, `src/utils`, `src/types`, `src/i18n` | `src/api`, `src/storage`, `src/services` (excepto componentes domain con justificación) |
| `src/services/` | `src/repositories`, `src/storage`, `src/utils`, `src/types`, `src/validators`, `src/constants` | `react-native`, `expo-*` (excepción: `biometric.service` con `expo-local-authentication`), `src/components`, `src/stores` |
| `src/api/` | `src/types`, `src/validators`, `src/utils`, `src/constants` | Cualquier cosa de capas superiores. |

---

## 10. Crecimiento del proyecto

### 10.1 Cuándo dividir un archivo

- **Componente > 200 líneas** → extraer subcomponentes o hooks.
- **Hook > 100 líneas** → repensar si está haciendo demasiado.
- **Servicio > 300 líneas** → dividir por subdominio.
- **Schema Zod > 150 líneas** → dividir por entidad.

### 10.2 Cuándo crear una carpeta nueva

- **Más de 5 archivos relacionados** sin carpeta común.
- **Feature autocontenida** que no encaja en las existentes.

### 10.3 Cuándo NO crear carpeta

- Para 1-2 archivos sueltos.
- Por miedo a "ensuciar" la raíz de otra carpeta.

---

## 11. Reglas para Claude y para el equipo

1. **Antes de crear un archivo, verifica que no exista uno equivalente.**
2. **Antes de crear una carpeta, lee la sección relevante de este documento.**
3. **Si un archivo no encaja en ninguna carpeta, NO lo metas en `utils/`.** Documenta la decisión y propone carpeta nueva.
4. **Imports siempre con alias `@/...`.** Imports relativos solo dentro del mismo módulo.
5. **Naming consistente.** Si dudas, busca un archivo similar y sigue su patrón.
6. **Cuando agregues algo, sigue el orden alfabético dentro de la carpeta.** Mejora navegación.

---

## 12. Documentos relacionados

- `ARCHITECTURE.md` — Modelo conceptual de capas.
- `CODING_STANDARDS.md` — Reglas de estilo, ESLint, commits.
- `SECURITY.md` — Seguridad por capa.
- `API_CONTRACT.md` — Contrato del API consumido por `src/api/`.

---

**Versión:** 1.0
**Última actualización:** Por ajustar al primer commit.
**Owner:** Equipo MOLTECH.
