# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status: specification-first, pre-implementation

This is **not** a runnable app yet. There is no `package.json`, no Expo project, no source tree under `src/` or `app/`, no tests, no build/lint/dev commands. What exists today:

- `docs/` — six spec documents that are the **source of truth** for the future app (architecture, structure, coding standards, security, API contract, design system). All in Spanish, all v1.0.
- `database/` — PostgreSQL schema for the backend (`moltech_schema_v2.sql` + DBML). Snake_case in Spanish (`usuarios`, `alquileres`, `metodos_pago`, `pagos`).
- `theme-starter/` — TypeScript design tokens (`colors.ts`, `typography.ts`, `spacing.ts`, etc.) intended to be moved verbatim into `src/theme/` once the Expo project is scaffolded.
- `skills/instalables/` — installable Claude Code skills (`.skill` zip files) that enforce MOLTECH conventions. Their unzipped source lives in `skills/docs/`.
- `screenshots/` — Figma reference designs for the app screens.

When the user asks to "set up the project," "scaffold," or starts writing actual app code, the target layout (Expo Router + `src/` layered) is fully specified in `docs/PROJECT_STRUCTURE.md`. Do not invent a different layout — follow that doc and move `theme-starter/` into `src/theme/`.

## Project: MOLTECH

Mobile app (iOS + Android) for hourly **power bank rentals** in Colombia. Stack target (per `ARCHITECTURE.md`): React Native + Expo, TypeScript strict, Expo Router, Zustand (client state), TanStack Query (server state), React Hook Form + Zod, Axios, Expo SecureStore, MMKV.

## Architecture (read `docs/ARCHITECTURE.md` before designing anything)

3-layer Layered Architecture with Clean/MVVM flavoring. Dependencies flow strictly inward — **enforced by ESLint boundaries** in the future setup, but you must respect it now too:

```
Presentation (app/, src/components, src/hooks, src/stores, src/queries)
    ↓
Domain        (src/services, src/validators, src/types/domain, src/constants/business)
    ↓
Data          (src/api, src/repositories, src/storage, src/types/dto)
```

Hard rules that constantly come up:

- **Domain code (`src/services/`) must not import `react-native` or `expo-*`.** Single documented exception: `biometric.service.ts` may import `expo-local-authentication`.
- **Components must not import `axios` or call `SecureStore`/MMKV directly.** They consume `src/queries/*.queries.ts` (server data) or `src/hooks/business/*` (cross-cutting flows).
- **API client functions return data already unwrapped from the envelope** and validated with Zod; they throw `ApiError` on failure.
- **One Axios instance** in `src/api/client.ts` with interceptors for auth + 401 refresh (mutex-deduplicated, never two refreshes in parallel).
- **Zod schemas are the source of truth for types.** Infer with `z.infer`, never duplicate the type by hand.
- **Path aliases:** `@/*` → `src/*`, `@app/*` → `app/*`, `@assets/*` → `assets/*`. Relative imports only inside the same module folder.

## Security: non-negotiables (read `docs/SECURITY.md` for the full list)

Payment-handling app under Colombian Habeas Data + (indirectly) PCI-DSS. These rules are not preferences — violating them is an incident:

- **PAN, CVV, PIN, magnetic-stripe data: never touched by this app.** Capture happens inside the gateway SDK/checkout. We only store the gateway-issued opaque token, last-4, brand, exp month/year, cardholder name, and transaction IDs.
- **Tokens go in Expo SecureStore only.** Not in AsyncStorage, not in persisted Zustand. AsyncStorage is forbidden for sensitive data; MMKV is for non-sensitive cache (encrypted MMKV for PII).
- **Access token TTL: 15 min. Refresh token: 30 days, rotative; reuse triggers full session revocation.**
- **Idempotency keys (UUID v4) are mandatory on every payment-creating request** (e.g. `POST /rentals`). Backend dedupes by `(user_id, idempotency_key)` for 24h.
- **No PII or tokens in logs.** Use `@/utils/logger` (with scrubbing), never `console.log` (linter blocks it).
- **`FLAG_SECURE`** on Android (and iOS equivalent) during payment-data capture screens.
- Spec defaults: `staleTime` and `gcTime` are set explicitly per query, never rely on defaults.

## API contract (read `docs/API_CONTRACT.md`)

- REST/JSON, `/api/v1/...`, `application/json` UTF-8.
- **Envelope:** every response is `{ data, meta, error }`. `data` and `error` are mutually exclusive.
- **JSON keys: camelCase. URLs: kebab-case. IDs: UUID v4. Dates: ISO 8601 with timezone.**
- **Decimals are strings** (e.g. `"5000.50"`) — JS floats lose precision on money. Use `decimal.js` / `big.js` for math.
- DB is in Spanish snake_case (`hora_inicio`, `costo_final`, `metodos_pago`); the backend transforms to camelCase at serialization. The mobile client deals only in camelCase.

## Design system (read `docs/DESIGN_SYSTEM.md`; tokens live in `theme-starter/`)

- Brand red: `#E30613` (`primary.500`). Black: `#000000` (`secondary.1000`). Tagline: "Confiabilidad en movimiento".
- **Components consume semantic tokens** (`colors.bg.*`, `colors.text.*`), not raw palette. The theme provider maps palette → semantic per light/dark mode.
- **No hardcoded colors, spacing, or font sizes in components.** If you see `#FFFFFF` or `padding: 16` literal in a component, it's a bug — go through `theme.colors.*` / `theme.spacing.*`.
- When translating Figma → code, **the design system wins over the Figma file**. Round drifted values to the nearest token (e.g. Figma's `15px` → `spacing.md` which is `16`, Figma's `#E40714` → `primary.500`).

## Coding standards (read `docs/CODING_STANDARDS.md`)

Things that bite if missed:

- **TypeScript strict** with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` on. `any` forbidden, `!` (non-null assertion) forbidden, `as` requires justification (Zod-validated narrow / `as const` / typed ref / test mock).
- **Prefer union types over TS enums.**
- **Functional components only.** Named exports everywhere except in `app/` (Expo Router needs default exports for screens).
- **Memoization is opt-in with profiler evidence**, not default.
- **Lists use `FlashList`** (Shopify), never `FlatList`. `keyExtractor` always uses the item id, never the index.
- **`expo-image`** instead of `Image` from RN.
- **Strings via `t()`** from i18n — no hardcoded user-visible strings (linter enforces).
- **`date-fns`**, never `moment`. Server sends ISO 8601 with TZ; client renders in device TZ; client sends ISO 8601 with TZ.
- **Conventional Commits** (commitlint): `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `revert`. Subject in imperative, lowercase, ≤72 chars, no trailing period.
- Naming suffixes for files: `*.api.ts`, `*.service.ts`, `*.schema.ts`, `*.store.ts`, `*.queries.ts`, `*.types.ts`, `*.dto.ts`. Components: `PascalCase.tsx` inside a `PascalCase/` folder with `index.ts` re-export.
- Event naming: prop is `onXxx`, internal handler is `handleXxx`.

## State management decision rule

> Server data → **TanStack Query**. Client-only data → **Zustand** (small per-domain stores, never a megastore). Single-component data → `useState`.

Query keys come from a centralized factory in `src/queries/query-keys.ts` — never write key strings inline.

## Repository-specific conventions

- **Documentation language is Spanish (Colombia).** Existing docs and DB identifiers are in Spanish. New docs and user-facing strings should match. Code identifiers stay English (e.g. `calculateRentalCost`, not `calcularCostoAlquiler`).
- **The docs are versioned and changes go in their own PR.** Per the docs themselves: don't modify `ARCHITECTURE.md` / `SECURITY.md` / etc. "in passing" alongside a feature change. If a code change requires breaking a documented rule, update the doc first.
- **Database changes** live in `database/` as new SQL migration files; `moltech_schema_v2.sql` is the current head. Mirror any schema change in the corresponding DBML.
- **Skills in `skills/instalables/`** are pre-built `.skill` archives a developer installs into their Claude Code; the editable source is in `skills/docs/skill-*.md`. If asked to update a skill, edit the markdown source — do not try to edit the binary `.skill` file directly.

## Eficiencia operativa (cómo trabajar, no qué construir)

- **Lee solo lo que necesitas.** No abras `docs/ARCHITECTURE.md` completo si la tarea es agregar un campo a un formulario; usa Grep para encontrar lo específico.
- **No re-leas docs ya cargados en contexto.** Si en este turno ya viste `SECURITY.md`, no lo vuelvas a leer en el siguiente turno.
- **Agrupa edits.** Prefiere un cambio grande coherente sobre 10 edits incrementales del mismo archivo.
- **No verifiques tu propio output con `cat`/`ls` después de escribir.** Confía en el resultado del tool Edit/Write.
- **No corras lints/tests después de cada archivo.** Córrelos al final, una sola vez, cuando termines la tarea completa.
- **Comandos Bash simples.** No uses `cd ... && comando` ni redirección `>` a archivos absolutos ni `&` para background — disparan prompts de seguridad. Usa el parámetro `cwd` del tool Bash.
- **Si no estás seguro de algo del spec, pregunta al usuario en una sola frase** en vez de leer 3 docs para inferirlo.
- **Antes de tareas grandes, propón un plan corto** (3-5 pasos) y espera OK. Evita rehacer trabajo.
