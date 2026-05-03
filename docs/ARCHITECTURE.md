# ARCHITECTURE.md — MOLTECH Mobile App

> Documento maestro de arquitectura técnica del cliente móvil de MOLTECH (alquiler de power banks).
> Toda decisión de código debe ser consistente con este documento. Si un cambio rompe estas reglas, primero se actualiza el documento, luego el código.

---

## 1. Contexto

**Producto:** App móvil de MOLTECH para alquiler de power banks por hora.

**Plataformas:** iOS y Android desde un único codebase.

**Patrón arquitectónico:** Layered Architecture de 3 capas (Presentation / Domain / Data), inspirada en Clean Architecture, con hooks como ViewModels (MVVM) y servicios como Use Cases. Ver sección **2.5** para el detalle.

**Stack base:**
- **React Native** vía **Expo (SDK más reciente estable)**
- **TypeScript** (modo `strict`)
- **Expo Router** para navegación
- **Zustand** para estado del cliente
- **TanStack Query (React Query)** para estado del servidor
- **React Hook Form + Zod** para formularios y validación
- **Axios** como cliente HTTP
- **Expo SecureStore** para datos sensibles
- **MMKV** para cache de alto rendimiento (no sensible)

**Restricciones de negocio críticas:**
- La app procesa pagos vía pasarela externa (Wompi/PayU/MercadoPago).
- **NO** se almacenan datos PCI (números de tarjeta, CVV) en el dispositivo bajo ninguna circunstancia.
- Solo se manejan tokens y referencias entregadas por la pasarela.

---

## 2. Principios arquitectónicos

Toda decisión técnica debe respetar estos principios. En orden de prioridad:

1. **Seguridad primero.** Si una decisión simplifica el código pero compromete seguridad, se rechaza.
2. **Separación de responsabilidades.** UI no sabe de HTTP. HTTP no sabe de UI. Lógica de negocio no depende de ninguno de los dos.
3. **Predecibilidad sobre cleverness.** Código aburrido y obvio gana sobre código ingenioso.
4. **Type-safety end-to-end.** Si TypeScript permite `any`, lo prohibimos por linter. Tipos compartidos entre capas.
5. **Fail loud, fail early.** Errores deben emerger en desarrollo, no esconderse hasta producción.
6. **Testabilidad por diseño.** Si algo no se puede testear fácilmente, está mal diseñado.

---

## 2.5. Patrón arquitectónico

**El patrón arquitectónico de la app móvil MOLTECH es:**

> **Layered Architecture de 3 capas (Presentation / Domain / Data), inspirada en Clean Architecture, con hooks personalizados actuando como ViewModels (patrón MVVM) y servicios actuando como Use Cases (patrón Clean Architecture).**

Esta es la respuesta oficial del proyecto cuando alguien pregunte qué arquitectura usamos (auditorías, entrevistas técnicas, documentación externa, due diligence).

### Composición del patrón

| Capa de la app | Patrón equivalente | Responsabilidad |
|---|---|---|
| **Presentation** | View + ViewModel (MVVM) | UI, navegación, estado de cliente. Los hooks personalizados (`useActiveRental`, etc.) son los ViewModels que la View consume. |
| **Domain** | Use Cases + Entities (Clean Architecture) | Reglas de negocio puras. Servicios como `calculateRentalCost()` son Use Cases independientes de UI y de red. |
| **Data** | Repositories + Data Sources (Clean Architecture) | Acceso a datos. Repositorios abstraen el origen (API, storage local) detrás de una interfaz de dominio. |

### Por qué este patrón y no otro

**Por qué no Clean Architecture pura (4-5 capas con inversión de dependencias formal):**
Burocracia excesiva para una app de este tamaño. Conservamos los **beneficios** (separación, testabilidad, dirección de dependencias) sin el **costo** (interfaces para todo, 4 archivos para hacer un login).

**Por qué no MVVM puro:**
MVVM solo cubre la capa de presentación. No dice nada sobre cómo organizar el dominio ni el acceso a datos. En una app con pagos necesitamos más estructura.

**Por qué no MVC clásico:**
Patrón legacy en móvil. En RN moderno termina siendo "Massive View Controller" — todo se concentra en el componente. **Prohibido en este proyecto.**

**Por qué no Feature-Sliced Design (FSD):**
Excelente patrón, pero curva de aprendizaje alta y exceso de granularidad para una app mediana. Si MOLTECH crece a 50+ features podría migrarse progresivamente.

**Por qué sí Layered Architecture con sabor a Clean:**

- ✅ Separación clara de responsabilidades.
- ✅ Alta testabilidad (servicios testeables sin RN, sin red, sin storage).
- ✅ Dirección de dependencias controlada (UI no contamina el dominio).
- ✅ Permite cambiar de pasarela de pago, backend o framework de UI sin reescribir reglas de negocio.
- ✅ Curva de aprendizaje razonable para equipos mixtos.
- ✅ Es el patrón **mainstream en RN profesional en 2025** (usado en fintechs latinoamericanas y empresas grandes).

### Reglas de oro del patrón

1. **El dominio no sabe que existe React Native.** Si importas algo de `react-native` o `expo-*` dentro de `src/services/`, está mal.
2. **La presentación no sabe que existe Axios.** Si importas `axios` dentro de un componente, está mal.
3. **La capa de datos no sabe que existe el negocio.** Un cliente API solo sabe de DTOs, no de reglas como "un alquiler tiene mínimo 1 hora".
4. **Las dependencias apuntan hacia adentro.** Presentation → Domain → Data. Nunca al revés.

---

## 3. Arquitectura por capas

La app sigue un modelo de **3 capas** con dirección de dependencia estricta:

```
┌─────────────────────────────────────────────┐
│  PRESENTATION (screens, components, hooks)  │  ← UI, navegación, interacción
├─────────────────────────────────────────────┤
│  DOMAIN (services, business logic, types)   │  ← Reglas de negocio puras
├─────────────────────────────────────────────┤
│  DATA (api clients, storage, repositories)  │  ← Acceso a datos externos
└─────────────────────────────────────────────┘
```

### Reglas de dependencia (NO NEGOCIABLES)

- **Presentation** puede importar de **Domain** y **Data**.
- **Domain** puede importar de **Data** (solo interfaces/tipos, no implementaciones concretas si se puede evitar).
- **Data** **NUNCA** importa de Presentation ni de Domain (excepto tipos puros).
- Imports circulares están **prohibidos**. ESLint lo enforza.

> **Nota sobre granularidad intra-capa:**
>
> - **Data**: la capa `api` puede importar de `storage` y `config` (interceptor lee tokens + baseURL del env). La capa `storage` puede importar de sí misma (submódulos: `keys`, `secure`, `cache`).
> - **Domain**: la capa `validators` puede importar de sí misma (composición modular: `common.schema.ts` contiene helpers reutilizados por `auth.schema.ts`, `rental.schema.ts`, `payment.schema.ts`, etc.).
> - **Presentation**: la capa `queries` puede importar de sí misma y de `repositories` (los hooks de TanStack Query envuelven repositorios; query keys y hooks se componen entre sí). El root de `app/` (sólo `_layout.tsx`) puede importar de `api` para registrar callbacks de boot (`setAuthFailureHandler`); las pantallas NO deben importar `api` directamente — pasan por `queries`.
> - **Infraestructura de mocks**: la capa `mocks` puede importar de sí misma (composición modular: `db.ts`, `utils.ts`, `factories/*`, `handlers/*` y `init.ts` se componen entre sí). Solo es cargada cuando `__DEV__` y nunca debe ser importada por código de producción.
>
> Estas son extensiones del modelo base pero NO permiten que las capas crucen verticalmente: `api` no toca servicios/repositorios/presentation; `validators` no toca api/storage/services; `queries` no toca presentation/stores; `mocks` no toca api/services/repositorios. La especificación exacta vive en `eslint.config.mjs` (regla `boundaries/dependencies`).

### ¿Qué va en cada capa?

**Presentation**
- Screens (`app/`)
- Componentes UI (`src/components/`)
- Hooks de UI (`src/hooks/ui/`)
- Stores de Zustand (`src/stores/`) — viven aquí porque son estado de cliente/UI

**Domain**
- Servicios de negocio (`src/services/`)
- Validadores Zod (`src/validators/`)
- Tipos de dominio (`src/types/domain/`)
- Constantes de negocio (`src/constants/business/`)

**Data**
- Clientes API (`src/api/`)
- Repositorios (`src/repositories/`) — abstraen storage local + remoto
- Storage wrappers (`src/storage/`)
- Tipos DTO (`src/types/dto/`)

---

## 4. Estructura de carpetas

Combinamos **feature-based** (en `app/`) con **layer-based** (en `src/`). Esto da claridad por feature en navegación pero mantiene servicios compartidos centralizados.

```
moltech-mobile/
├── app/                          # Expo Router — pantallas
│   ├── _layout.tsx               # Root layout (providers, fonts, splash)
│   ├── index.tsx                 # Pantalla inicial / redirect
│   ├── (auth)/                   # Grupo de rutas no autenticadas
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── verify.tsx
│   ├── (app)/                    # Grupo de rutas autenticadas
│   │   ├── _layout.tsx           # Tab navigator
│   │   ├── (tabs)/
│   │   │   ├── home.tsx          # Mapa de estaciones
│   │   │   ├── rentals.tsx       # Mis alquileres
│   │   │   └── profile.tsx
│   │   ├── stations/[id].tsx
│   │   ├── rental/
│   │   │   ├── start.tsx
│   │   │   ├── active.tsx
│   │   │   └── complete.tsx
│   │   └── payment/
│   │       ├── methods.tsx
│   │       └── add.tsx
│   └── +not-found.tsx
│
├── src/
│   ├── api/                      # DATA: clientes HTTP
│   │   ├── client.ts             # Axios instance + interceptors
│   │   ├── endpoints/
│   │   │   ├── auth.api.ts
│   │   │   ├── stations.api.ts
│   │   │   ├── rentals.api.ts
│   │   │   └── payments.api.ts
│   │   └── errors.ts
│   │
│   ├── repositories/             # DATA: combinan API + storage
│   │   ├── auth.repository.ts
│   │   └── user.repository.ts
│   │
│   ├── storage/                  # DATA: wrappers de storage
│   │   ├── secure.ts             # SecureStore (tokens)
│   │   └── cache.ts              # MMKV (cache no sensible)
│   │
│   ├── services/                 # DOMAIN: lógica de negocio
│   │   ├── auth.service.ts
│   │   ├── rental.service.ts
│   │   └── payment.service.ts
│   │
│   ├── validators/               # DOMAIN: schemas Zod
│   │   ├── auth.schema.ts
│   │   ├── rental.schema.ts
│   │   └── payment.schema.ts
│   │
│   ├── stores/                   # PRESENTATION: Zustand
│   │   ├── auth.store.ts
│   │   ├── rental-flow.store.ts
│   │   └── ui.store.ts
│   │
│   ├── queries/                  # PRESENTATION: TanStack Query hooks
│   │   ├── auth.queries.ts
│   │   ├── stations.queries.ts
│   │   └── rentals.queries.ts
│   │
│   ├── components/               # PRESENTATION: componentes
│   │   ├── ui/                   # Design system (Button, Input, Card)
│   │   ├── forms/                # Componentes de formulario
│   │   ├── domain/               # Componentes específicos de negocio
│   │   │   ├── StationCard.tsx
│   │   │   └── RentalTimer.tsx
│   │   └── layout/               # Headers, footers, containers
│   │
│   ├── hooks/                    # PRESENTATION: hooks
│   │   ├── ui/                   # useTheme, useKeyboard, etc.
│   │   └── business/             # useActiveRental, useNearbyStations
│   │
│   ├── types/
│   │   ├── domain/               # Tipos de negocio (Rental, Station, User)
│   │   └── dto/                  # Tipos del wire (request/response)
│   │
│   ├── constants/
│   │   ├── business/             # Tarifas, límites, reglas
│   │   └── config/               # URLs, timeouts, keys
│   │
│   ├── theme/                    # Design tokens
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   └── index.ts
│   │
│   ├── utils/                    # Utilidades puras
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   └── date.ts
│   │
│   └── i18n/                     # Internacionalización
│       ├── es.json
│       └── en.json
│
├── assets/                       # Imágenes, fuentes, lottie
├── tests/                        # Tests E2E (Maestro)
├── .env.example
├── app.config.ts                 # Config dinámica de Expo
├── eas.json                      # Build profiles
├── tsconfig.json
└── package.json
```

---

## 5. Navegación: Expo Router

### Por qué Expo Router

- Es el estándar oficial de Expo (SDK 50+).
- File-based routing reduce boilerplate y errores de configuración.
- Deep linking automático (crítico para callbacks de pasarela de pago).
- Type-safe routes con `experimental.typedRoutes`.

### Estructura de rutas

- `(auth)` → Grupo no autenticado. Redirect a `(app)` si hay sesión.
- `(app)` → Grupo autenticado. Redirect a `(auth)/login` si no hay sesión.
- La protección se implementa en `_layout.tsx` de cada grupo, no en cada pantalla.

### Deep linking

Esquema único: `moltech://`. Casos críticos:

- `moltech://payment/success?ref=...` → callback de pasarela.
- `moltech://payment/failure?ref=...` → callback de pasarela.
- `moltech://rental/qr?code=...` → escaneo de QR externo.

Toda URL externa que entre a la app **debe validarse** antes de actuar (origen, formato, firma si aplica).

---

## 6. Manejo de estado

### Regla de oro

> ¿El dato vive en el servidor? → **TanStack Query**.
> ¿El dato vive solo en el cliente? → **Zustand**.
> ¿El dato vive solo en este componente? → `useState`.

### TanStack Query (estado del servidor)

Maneja: estaciones, power banks, alquileres, historial, perfil, métodos de pago.

**Convenciones:**
- Cada feature tiene su archivo `*.queries.ts` con hooks `useX` y `useXMutation`.
- Query keys siguen patrón: `['domain', 'subdomain', ...params]`. Ej: `['rentals', 'active', userId]`.
- Tiempo de stale por defecto: 5 minutos. Override por query si aplica.
- **Nunca** se llama directamente al cliente API desde un componente. Siempre vía hook de query.

### Zustand (estado del cliente)

Maneja: sesión activa, tema, idioma, flujo de alquiler en curso, filtros de UI.

**Convenciones:**
- Stores pequeños y específicos por dominio. NO un megastore.
- Persistencia explícita: solo lo que debe sobrevivir al cierre de la app.
- Datos sensibles (tokens) NO se persisten con el middleware estándar de Zustand. Se guardan en SecureStore vía un store específico.

**Stores planeados:**
- `auth.store.ts` → usuario actual, estado de sesión (sin tokens crudos).
- `rental-flow.store.ts` → estado temporal del flujo de alquiler en curso.
- `ui.store.ts` → tema, idioma, banners.

### useState local

Para todo lo demás: estado de un input mientras se escribe, toggle de un acordeón, etc.

---

## 7. Capa de datos (API + Storage)

### Cliente HTTP

Una única instancia de Axios en `src/api/client.ts` con:

- **Base URL** desde variable de entorno.
- **Interceptor de request**: agrega `Authorization: Bearer <token>` desde SecureStore.
- **Interceptor de response**: maneja 401 → intento de refresh → reintento. Si falla, logout.
- **Timeout**: 15 segundos por defecto.
- **Normalización de errores**: todo error sale como `ApiError` con shape consistente.

### Repositorios

Patrón opcional pero recomendado para flujos complejos. Un repositorio:

- Coordina API + storage local.
- Expone métodos de dominio (`getCurrentUser()`, no `GET /users/me`).
- Es la única capa que conoce ambos mundos.

#### Cuándo crear un Repository

Crear un repository SOLO cuando un flujo combina dos o más fuentes de datos (ej: API + SecureStore, API + MMKV, API local + API remoto).

**Ejemplos de cuándo SÍ:**
- `authRepository.login()` → llama API + guarda tokens en SecureStore.
- `userRepository.getCurrent()` → intenta cache local + fallback a API.
- `rentalRepository.getActive()` → API + SecureStore (si almacenamos estado del rental localmente para offline).

**Ejemplos de cuándo NO:**
- Listar estaciones (lectura pura cacheada por TanStack Query) → API directo desde query, sin repository.
- Obtener detalles de una estación → API directo.
- Configuración de la app → solo storage, sin API → directo desde stores.

#### Patrón canónico: authRepository

```typescript
// src/repositories/auth.repository.ts
import { authApi } from '@/api/endpoints/auth.api';
import { secureStorage } from '@/storage/secure.storage';
import type { LoginInput, AuthSession } from '@/types/domain/auth';

export const authRepository = {
  async login(input: LoginInput): Promise<AuthSession> {
    const session = await authApi.login(input);
    await secureStorage.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
    return session;
  },

  async logout(): Promise<void> {
    try {
      await authApi.logout();
    } catch {
      // Si el logout falla en backend, igual limpiamos local
    }
    await secureStorage.clearTokens();
  },

  async getStoredTokens() {
    return secureStorage.getTokens();
  },
};
```

**Reglas:**
- El repository expone métodos de dominio (`login`, `logout`), no rutas HTTP (`postAuthLogin`).
- Es la única capa que conoce ambas fuentes (API + Storage).
- No tiene estado. Solo composición.
- NO importa de `src/components/`, `src/hooks/`, `src/queries/` ni `src/stores/`.

### Storage

**Tres niveles:**

1. **SecureStore (Expo)** → tokens, refresh tokens, biometric flags. Encriptado por OS.
2. **MMKV** → cache de queries de TanStack Query, preferencias no sensibles. Rapidísimo.
3. **AsyncStorage** → **NO USAR**. Reemplazado por MMKV. Solo si una librería externa lo requiere.

**Datos PCI (tarjetas, CVV):** **NUNCA tocan ningún storage**. Se envían directo a la pasarela vía su SDK y solo se guarda el token que devuelve.

---

## 8. Capa de dominio (servicios + validadores)

### Servicios

Funciones puras (o clases sin estado mutable) que encapsulan reglas de negocio.

**Ejemplo:** `rental.service.ts` exporta `calculateRentalCost(durationHours, ratePerHour, coupon?)`. Esto vive aquí, no en el componente ni en el API client. Razón: si mañana cambia la regla, se cambia en un solo lugar y se testea unitariamente.

#### Cuándo crear un Service

Crear un service cuando hay una **regla de negocio pura** que:
- Es independiente de la red (no llama API).
- Es independiente de UI (no usa hooks de React).
- Es independiente de storage (no lee/escribe SecureStore ni MMKV).
- Puede ser testeada con tests unitarios sin mocks de RN.

#### Patrón canónico

```typescript
// src/services/rental-pricing.service.ts
import type { Coupon } from '@/types/domain/coupon';

interface CalculateRentalCostParams {
  durationMinutes: number;
  ratePerHour: string;       // decimal as string
  coupon?: Coupon | null;
}

interface RentalCostBreakdown {
  baseCost: string;          // decimal as string
  discount: string;
  total: string;
}

export function calculateRentalCost(
  params: CalculateRentalCostParams
): RentalCostBreakdown {
  // Lógica pura: matemática, sin side effects.
  // Usa Big.js o decimal.js para precisión.
}
```

**Reglas:**
- NO importar de `react-native`, `expo-*`, `axios`, etc.
- NO acceder a `process.env` ni a configuración global.
- Funciones puras siempre que sea posible.
- Los inputs y outputs son tipos de dominio (`@/types/domain/*`), no DTOs.
- Crear services lazy: solo cuando aparece un caso real, no preventivamente.

### Validadores Zod

**Toda entrada del usuario y toda respuesta del API se valida con Zod.**

- Schemas en `src/validators/`.
- Uno por entidad: `auth.schema.ts`, `rental.schema.ts`.
- Los tipos TypeScript se infieren del schema (`z.infer<typeof Schema>`), nunca se duplican.

#### Helpers Zod compartidos

Algunos schemas son reutilizados en múltiples DTOs. Viven en `src/validators/common.schema.ts`:

```typescript
import { z } from 'zod';

// UUID v4 estricto (Zod v4 sintaxis)
export const UuidSchema = z.uuid();

// ISO 8601 con timezone (Zod v4 sintaxis)
export const IsoDateSchema = z.iso.datetime({ offset: true });

// Decimal como string (no float — preserva precisión para money)
export const DecimalStringSchema = z.string().regex(
  /^-?\d+(\.\d+)?$/,
  'Must be a numeric string'
);

// Envelope estándar (data + meta + error)
export const ApiEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: dataSchema.nullable(),
    meta: z.unknown().nullable(),
    error: z.object({
      code: z.string(),
      message: z.string(),
      details: z.unknown().optional(),
      requestId: z.string().optional(),
      timestamp: IsoDateSchema.optional(),
    }).nullable(),
  });

// Type helper para responses ya desenvueltas (lo que el interceptor entrega)
export type ApiData<T> = T;
```

**Reglas:**
- Cualquier campo común (UUID, fechas, decimales) debe usar estos helpers.
- NO definir `z.string().uuid()` ad-hoc en cada DTO — siempre `UuidSchema`.
- Los DTOs específicos (Station, Rental, etc.) viven en archivos separados por entidad.

> **Nota sobre Zod v4:** El proyecto usa Zod v4. Diferencias respecto a v3:
>
> - `z.uuid()` reemplaza a `z.string().uuid()` (v3 deprecada).
> - `z.iso.datetime({ offset: true })` reemplaza a `z.string().datetime({ offset: true })`.
> - Para acceder a issues de un `ZodError` usar `error.issues` (la propiedad `error.errors` fue removida).
> - Helpers nuevos: `z.treeifyError(error)` (jerarquía estructurada), `z.prettifyError(error)` (string formateado), `z.flattenError(error)` (reemplaza al método `error.flatten()`).
> - `z.infer<typeof X>` sigue funcionando igual.

---

## 9. Capa de presentación (componentes + hooks)

### Componentes

**Tres categorías:**

1. **`ui/`** → Design system. Sin lógica de negocio. Reutilizables. Ej: `<Button />`, `<Input />`.
2. **`forms/`** → Composiciones de UI con react-hook-form. Ej: `<LoginForm />`.
3. **`domain/`** → Específicos del negocio MOLTECH. Ej: `<StationCard />`, `<RentalTimer />`.

**Reglas:**
- Functional components con hooks. Class components prohibidos.
- Props **siempre** tipadas con interfaces (no `type` inline para props de componentes).
- Memoización (`React.memo`, `useMemo`, `useCallback`) **solo cuando hay evidencia de necesidad**, no por defecto.
- Cada componente acepta opcionalmente `testID` para testing.

### Hooks personalizados

- `hooks/ui/` → reusables sin lógica de negocio (`useKeyboard`, `useDebounce`).
- `hooks/business/` → encapsulan flujos de negocio (`useActiveRental` que combina query + store).

---

## 10. Seguridad — referencias

Esta sección es un resumen. El detalle vive en `SECURITY.md` (próximo documento).

**No negociables:**

- Tokens en **SecureStore**, nunca en AsyncStorage ni en estado de Zustand persistido.
- **Certificate pinning** habilitado en producción.
- Datos PCI **jamás** tocan el dispositivo. SDK de pasarela maneja UI sensible.
- **Biometría obligatoria** para acciones críticas (agregar método de pago, ver historial completo).
- Detección de **jailbreak/root** → degradar funcionalidad o bloquear pagos.
- Logs de producción **no contienen PII** ni tokens. Sentry con scrubbing configurado.
- Variables sensibles en **EAS Secrets**, no en `.env` commiteado.

---

## 11. Errores y observabilidad

### Manejo de errores

**Tres tipos:**

1. **Errores esperados de negocio** (saldo insuficiente, estación llena) → mostrar al usuario con mensaje claro.
2. **Errores técnicos recuperables** (timeout, 5xx) → reintentar automático (TanStack Query) y feedback al usuario.
3. **Errores inesperados** (crash) → Error Boundary global, log a Sentry, pantalla de fallback.

### Observabilidad

- **Sentry** para crash reporting y errores no manejados.
- **Eventos de negocio** trackeados con un wrapper propio (no usar SDK de analytics directo en componentes).
- Logs estructurados con niveles (`debug`, `info`, `warn`, `error`). En producción solo `warn` y superior.

---

## 12. Internacionalización

- **i18next + react-i18next** desde el día 1, aunque solo soportemos español inicialmente.
- Strings **prohibidos hardcoded** en componentes. Todo va por `t('clave')`.
- Namespace por feature: `auth`, `rental`, `payment`, `common`.
- Manejo de plurales y formato de monedas/fechas vía la API estándar de i18next.

---

## 13. Variables de entorno y configuración

- `app.config.ts` (no `app.json`) para permitir lógica dinámica.
- Variables públicas: prefijo `EXPO_PUBLIC_`. Visibles en cliente.
- Variables privadas: en `eas.json` como secretos. Solo disponibles en build time.
- Tres ambientes: `development`, `staging`, `production`. Cada uno con su bundle ID y nombre distinto para poder instalarlos en paralelo.

---

## 14. Testing — referencias

El detalle vivirá en `TESTING_STRATEGY.md`. Resumen:

- **Unit (Jest)**: servicios, validadores, utils. Coverage mínimo: 80% en `services/` y `validators/`.
- **Component (React Native Testing Library)**: componentes con lógica.
- **E2E (Maestro)**: flujos críticos — login, alquiler completo, pago.
- **Toda lógica de pago tiene tests obligatorios.** Sin excepción.

---

## 15. Reglas para Claude y para el equipo

Cuando escribas código en este proyecto (humano o IA):

1. **Lee este documento antes de proponer arquitectura.** Si vas a romper una regla, justifícalo en el PR.
2. **Respeta las capas.** Si un componente quiere llamar `axios` directo, está mal.
3. **No inventes carpetas.** Si no sabes dónde va algo, pregunta o documenta una decisión nueva aquí.
4. **TypeScript estricto.** `any` está prohibido por linter. Usa `unknown` y narrow.
5. **Tests acompañan al código.** Lógica de negocio sin test = PR rechazado.
6. **Seguridad antes que velocidad.** Si dudas, asume el camino más restrictivo.
7. **Cambios a este documento requieren PR aparte.** No se cambia arquitectura "de paso".

---

## 16. Roadmap de documentos relacionados

Este documento es el primero de una serie. Los siguientes están planeados:

- `PROJECT_STRUCTURE.md` — detalle de carpetas y convenciones de naming.
- `CODING_STANDARDS.md` — ESLint, Prettier, naming, comentarios.
- `SECURITY.md` — guía completa de seguridad para sistema de pagos.
- `DESIGN_SYSTEM.md` — tokens, componentes UI, integración con Figma.
- `STATE_MANAGEMENT.md` — patrones detallados de Zustand y TanStack Query.
- `API_CONTRACT.md` — contrato con el backend (mocks mientras tanto).
- `TESTING_STRATEGY.md` — pirámide de tests, coverage, E2E.
- `ENV_AND_SECRETS.md` — manejo de configuración y secretos por ambiente.
- `ACCESSIBILITY.md` — guidelines WCAG y RN específico.

---

## 17. Glosario

- **Layered Architecture**: Patrón arquitectónico oficial de la app. Tres capas (Presentation, Domain, Data) con dirección de dependencia estricta hacia el dominio.
- **Clean Architecture**: Patrón de Robert C. Martin del que tomamos los conceptos de Use Cases y Repositories.
- **MVVM (Model-View-ViewModel)**: Patrón de presentación. En esta app, los hooks personalizados son los ViewModels.
- **Use Case**: Función o servicio que encapsula una regla de negocio específica. Vive en `src/services/`.
- **Repository**: Patrón que abstrae el origen de los datos detrás de una interfaz de dominio.
- **PCI**: Payment Card Industry. Estándar de seguridad para datos de tarjeta.
- **PII**: Personally Identifiable Information. Datos que identifican a una persona.
- **DTO**: Data Transfer Object. Forma de los datos en el wire (API).
- **Stale time**: Tiempo durante el cual TanStack Query considera un dato fresco y no lo refetchea.

---

**Versión:** 1.0
**Última actualización:** Por ajustar al primer commit.
**Owner:** Equipo MOLTECH.
