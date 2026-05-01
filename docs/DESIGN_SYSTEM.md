# DESIGN_SYSTEM.md — MOLTECH Mobile App

> Sistema visual de la app móvil MOLTECH.
> Este documento es la **fuente de verdad** del diseño. Toda decisión visual debe ser consistente con este documento. Si un componente usa colores, tipografía o spacing fuera de este sistema, es un bug.
>
> **Origen:** Sistema extraído de los diseños oficiales de Figma del proyecto MOLTECH.

---

## 1. Identidad de marca

### 1.1 Nombre

**MOLTECH** (siempre en mayúsculas en código y documentación). El logo a veces muestra "MOL TECH" con separación por estética visual, pero el nombre escrito es siempre **MOLTECH**.

### 1.2 Tagline

> **"Confiabilidad en movimiento"**

Subtítulo del logo: **POWER BANK RENTAL SYSTEM**

### 1.3 Personalidad visual

| Atributo | Aplicación |
|---|---|
| **Energético** | Rojo vibrante como color principal, símbolos de rayo (⚡) |
| **Técnico** | Tipografía Inter, jerarquías claras, datos visibles |
| **Confiable** | Negro como segundo color, contrastes definidos, sin ornamentación innecesaria |
| **Móvil-first** | Diseñado para pantallas pequeñas, touch targets generosos |
| **Latinoamericano** | Cercano a usuarios hispanohablantes, tono directo |

### 1.4 Logo

**Variantes oficiales:**

- **Logo extendido** (horizontal con texto y tagline): pantallas hero — login, splash, registro.
- **Logo compacto** (cuadrado con ícono de batería): headers de navegación interna.
- **Ícono solo** (rayo en cuadrado rojo): notificaciones push, badges, avatar de marca.

**Espacio mínimo de respeto** alrededor del logo: igual a la altura del ícono de batería.

---

## 2. Paleta de colores

### 2.1 Colores fundacionales (Core palette)

Los 4 colores base de Moltech Core. **Todo color en la app deriva de estos.**

| Token | Hex | RGB | Uso |
|---|---|---|---|
| `primary` | `#E30613` | rgb(227, 6, 19) | Color de marca. Botones primarios, acentos críticos, montos, estados activos |
| `secondary` | `#000000` | rgb(0, 0, 0) | Negro absoluto. Botones inversos, textos fuertes, banners de alerta |
| `tertiary` | `#666666` | rgb(102, 102, 102) | Gris medio. Textos secundarios, descripciones, íconos inactivos |
| `neutral` | `#F5F5F5` | rgb(245, 245, 245) | Gris muy claro. Fondos de inputs, fondos secundarios |

### 2.2 Escalas tonales

Cada color fundacional tiene una **escala de 11 tonos** (0–1000) para uso consistente:

#### Primary (rojo MOLTECH)

| Tono | Hex | Uso típico |
|---|---|---|
| `primary.50` | `#FFF1F2` | Fondos sutiles tinted (chips, cards de promo) |
| `primary.100` | `#FFE0E2` | Hover sutil, badges suaves |
| `primary.200` | `#FFB8BD` | Estados hover sobre tinted |
| `primary.300` | `#FF8B93` | Decorativo |
| `primary.400` | `#F5404D` | Variante más viva |
| `primary.500` | `#E30613` | **Color base oficial** |
| `primary.600` | `#C5050F` | Hover sobre primary |
| `primary.700` | `#A1040C` | Pressed sobre primary |
| `primary.800` | `#7A0309` | Variante oscura |
| `primary.900` | `#520206` | Texto sobre fondos rojos claros |
| `primary.950` | `#2D0103` | Casi negro con tinte rojo |

#### Secondary (negro)

| Tono | Hex | Uso típico |
|---|---|---|
| `secondary.50` | `#FAFAFA` | Off-white |
| `secondary.100` | `#F0F0F0` | Backgrounds |
| `secondary.200` | `#D9D9D9` | Borders sutiles |
| `secondary.300` | `#B8B8B8` | Disabled text |
| `secondary.400` | `#8C8C8C` | Placeholder |
| `secondary.500` | `#666666` | Texto secundario (= `tertiary`) |
| `secondary.600` | `#404040` | Texto muted |
| `secondary.700` | `#262626` | Texto fuerte |
| `secondary.800` | `#1A1A1A` | Backgrounds dark |
| `secondary.900` | `#0D0D0D` | Casi negro |
| `secondary.1000` | `#000000` | **Negro absoluto (oficial)** |

#### Neutral (grises)

| Tono | Hex | Uso típico |
|---|---|---|
| `neutral.0` | `#FFFFFF` | Blanco puro |
| `neutral.50` | `#FAFAFA` | Background light |
| `neutral.100` | `#F5F5F5` | **Background base (oficial)** |
| `neutral.200` | `#EEEEEE` | Borders |
| `neutral.300` | `#E0E0E0` | Borders medios |
| `neutral.400` | `#BDBDBD` | Disabled |
| `neutral.500` | `#9E9E9E` | Iconos inactivos |
| `neutral.600` | `#757575` | Texto secundario |
| `neutral.700` | `#616161` | Texto |
| `neutral.800` | `#424242` | Texto fuerte |
| `neutral.900` | `#212121` | Casi negro |

### 2.3 Colores semánticos (status)

Detectados en los diseños — usar SIEMPRE para sus estados respectivos:

| Token | Hex | Uso |
|---|---|---|
| `success` | `#00C853` | Estados positivos: "ACTIVO", "EN LÍNEA", "Listo", "5 disponibles" |
| `success.tint` | `#E8F5E9` | Fondos de badges de éxito |
| `success.dark` | `#00A148` | Texto verde sobre tinted |
| `warning` | `#FFA726` | Advertencias no críticas |
| `warning.tint` | `#FFF3E0` | Fondos de alerta amarilla |
| `error` | `#E30613` | **Igual al primary** (errores destructivos coinciden con la marca) |
| `error.tint` | `#FFEBEE` | Fondos de error suave |
| `info` | `#2196F3` | Información |
| `info.tint` | `#E3F2FD` | Fondos info |

### 2.4 Colores de redes sociales (login)

Estos NO son colores de MOLTECH, son colores oficiales de cada marca. Solo se usan en sus botones específicos.

| Token | Hex | Uso |
|---|---|---|
| `social.google.bg` | `#FFFFFF` | Fondo botón Google |
| `social.google.text` | `#1F1F1F` | Texto botón Google |
| `social.google.border` | `#E0E0E0` | Borde botón Google |
| `social.facebook.bg` | `#1877F2` | Fondo botón Facebook |
| `social.facebook.text` | `#FFFFFF` | Texto botón Facebook |
| `social.whatsapp.bg` | `#25D366` | Fondo botón WhatsApp ("Contáctanos") |
| `social.whatsapp.text` | `#FFFFFF` | Texto botón WhatsApp |

### 2.5 Tokens semánticos (los que se usan en componentes)

Los tokens fundacionales se usan **solo dentro del theme**. Los componentes usan **tokens semánticos** que apuntan a los fundacionales. Esto permite cambiar dark mode en una sola capa.

#### Light mode (default)

| Token semántico | → Apunta a | Uso |
|---|---|---|
| `bg.canvas` | `neutral.100` (#F5F5F5) | Fondo principal de pantallas |
| `bg.surface` | `neutral.0` (#FFFFFF) | Fondo de cards, modales |
| `bg.surfaceAlt` | `neutral.100` (#F5F5F5) | Fondos secundarios (inputs) |
| `bg.elevated` | `neutral.0` (#FFFFFF) | Cards elevados con sombra |
| `bg.inverted` | `secondary.1000` (#000000) | Fondos negros (botón secundario, banners) |
| `bg.brand` | `primary.500` (#E30613) | Fondos rojos de marca |
| `bg.brandTint` | `primary.50` (#FFF1F2) | Fondos rojos tenues (promos, chips) |
| `text.primary` | `secondary.1000` (#000000) | Texto principal |
| `text.secondary` | `neutral.600` (#757575) | Texto descriptivo |
| `text.muted` | `tertiary` (#666666) | Texto deshabilitado o muy secundario |
| `text.inverse` | `neutral.0` (#FFFFFF) | Texto sobre fondos oscuros/rojos |
| `text.brand` | `primary.500` (#E30613) | Texto en color de marca (montos, links) |
| `text.success` | `success.dark` (#00A148) | Texto verde |
| `border.default` | `neutral.200` (#EEEEEE) | Borders sutiles |
| `border.strong` | `neutral.300` (#E0E0E0) | Borders más visibles |
| `border.brand` | `primary.500` (#E30613) | Borders de selección/foco |
| `icon.default` | `neutral.600` (#757575) | Íconos en estado normal |
| `icon.brand` | `primary.500` (#E30613) | Íconos activos / de marca |
| `icon.inverse` | `neutral.0` (#FFFFFF) | Íconos sobre fondos oscuros |

#### Dark mode (auto-derivado)

| Token semántico | → Apunta a | Uso |
|---|---|---|
| `bg.canvas` | `secondary.900` (#0D0D0D) | Fondo principal |
| `bg.surface` | `secondary.800` (#1A1A1A) | Cards, modales |
| `bg.surfaceAlt` | `secondary.700` (#262626) | Fondos secundarios |
| `bg.elevated` | `secondary.800` (#1A1A1A) | Cards elevados |
| `bg.inverted` | `neutral.0` (#FFFFFF) | Inverso (botón blanco en dark) |
| `bg.brand` | `primary.500` (#E30613) | **Igual** (la marca no cambia) |
| `bg.brandTint` | `primary.950` (#2D0103) | Tint en dark |
| `text.primary` | `neutral.0` (#FFFFFF) | Texto principal |
| `text.secondary` | `neutral.400` (#BDBDBD) | Texto descriptivo |
| `text.muted` | `neutral.500` (#9E9E9E) | Muted |
| `text.inverse` | `secondary.1000` (#000000) | Inverso |
| `text.brand` | `primary.400` (#F5404D) | Rojo más claro para mejor contraste sobre dark |
| `text.success` | `success` (#00C853) | Verde |
| `border.default` | `secondary.700` (#262626) | Borders |
| `border.strong` | `secondary.600` (#404040) | Borders fuertes |
| `border.brand` | `primary.500` (#E30613) | Igual |
| `icon.default` | `neutral.400` (#BDBDBD) | Íconos normales |
| `icon.brand` | `primary.400` (#F5404D) | Íconos de marca |
| `icon.inverse` | `secondary.1000` (#000000) | Íconos sobre claro |

### 2.6 Reglas de uso de color

**Hacer:**
- Siempre usar tokens semánticos (`bg.surface`, `text.primary`) en componentes.
- Reservar `primary` para acciones principales y elementos de marca.
- Usar `success` solo para estados confirmados/positivos.
- Mantener contraste mínimo WCAG AA (4.5:1 para texto normal, 3:1 para texto grande).

**No hacer:**
- Hardcodear colores en componentes (`#E30613`, `#FFFFFF`).
- Usar más de 1 color de marca por pantalla (el rojo se gana atención solo si es escaso).
- Usar verde para acciones primarias (es solo para estados de éxito).
- Mezclar más de 2 colores de status simultáneamente en una pantalla.

---

## 3. Tipografía

### 3.1 Familia tipográfica

**Inter** (oficial). Cargada vía `expo-font` en `_layout.tsx`.

**Pesos requeridos:**
- `Inter-Regular` (400)
- `Inter-Medium` (500)
- `Inter-SemiBold` (600)
- `Inter-Bold` (700)

**Fallback de sistema:**
- iOS: `-apple-system`, `SF Pro`
- Android: `Roboto`

### 3.2 Escala tipográfica

11 niveles. Cada uno tiene `fontSize`, `lineHeight`, `fontWeight` y `letterSpacing` definidos.

| Token | Tamaño | Line height | Peso | Tracking | Uso |
|---|---|---|---|---|---|
| `display.lg` | 36px | 44px | 700 | -0.5 | Títulos hero (splash, error pages) |
| `display.md` | 32px | 40px | 700 | -0.5 | Pantallas con foco emocional ("¡Alquiler Iniciado!") |
| `display.sm` | 28px | 36px | 700 | -0.25 | Headers de pantalla principal ("Mis Tarjetas", "Crear Cuenta") |
| `heading.lg` | 24px | 32px | 700 | -0.25 | Headings importantes, montos grandes ("$45.800 COP") |
| `heading.md` | 20px | 28px | 600 | 0 | Subtítulos ("Estación Metro Plaza Central") |
| `heading.sm` | 18px | 26px | 600 | 0 | Headings secundarios |
| `body.lg` | 16px | 24px | 400 | 0 | Body principal en pantallas con poco texto |
| `body.md` | 14px | 22px | 400 | 0 | **Body por defecto** (uso más común) |
| `body.sm` | 13px | 20px | 400 | 0 | Body en cards densas |
| `label.md` | 12px | 16px | 500 | 0.5 | Labels de formularios, tabs ("PRECIO", "INICIO") |
| `label.sm` | 10px | 14px | 600 | 0.8 | Footers, captions, microcopy ("© 2024 MOLTECH...") |

### 3.3 Variantes con peso

Cualquier nivel puede usarse en peso diferente cuando el contexto lo requiera:

- `body.md` + 600 → Énfasis en texto inline.
- `heading.md` + 400 → Títulos suaves para no competir.

**Variantes preferidas predefinidas:**

| Variante | Uso |
|---|---|
| `body.md.semibold` | Botones, énfasis |
| `body.md.bold` | Énfasis fuerte en línea de texto |
| `label.md.bold` | Labels de mayor peso ("PREDETERMINADA") |

### 3.4 Reglas tipográficas

**Hacer:**
- Una sola fuente (Inter) en toda la app.
- Máximo 3 niveles de jerarquía por pantalla.
- `letterSpacing` positivo solo en labels y captions (legibilidad en tamaño chico).
- `letterSpacing` negativo en displays (mejora estética en tamaño grande).

**No hacer:**
- Mezclar 2+ familias tipográficas.
- Usar `italic` en UI (reservado para citas o términos extranjeros).
- Tamaños fuera de la escala (no `15px` random).
- Texto en mayúsculas sin tracking (se ve apretado).

### 3.5 Texto en mayúsculas

Detectado en labels (`PRECIO`, `ESTADO`, `EXP:`, `INICIO`, `ESCANEAR`). Reglas:

- Solo en `label.md` y `label.sm`.
- `letterSpacing: 0.5` mínimo para `label.md`, `0.8` para `label.sm`.
- Nunca en body o headings.

---

## 4. Spacing

### 4.1 Sistema base 4px

Toda separación en la app es múltiplo de 4. Sin excepciones.

| Token | Valor | Uso típico |
|---|---|---|
| `spacing.0` | 0 | Sin espacio |
| `spacing.0.5` | 2 | Microajustes (separar ícono de texto en chips densos) |
| `spacing.1` | 4 | Compactos extremos |
| `spacing.2` | 8 | Compactos (entre ícono y texto) |
| `spacing.3` | 12 | Entre elementos relacionados |
| `spacing.4` | 16 | **Default** entre elementos en cards |
| `spacing.5` | 20 | Padding de cards |
| `spacing.6` | 24 | Entre secciones dentro de pantalla |
| `spacing.8` | 32 | Entre secciones grandes |
| `spacing.10` | 40 | Margen superior de pantalla |
| `spacing.12` | 48 | Separadores grandes |
| `spacing.16` | 64 | Espacios hero |
| `spacing.20` | 80 | Espacios muy grandes (rara vez) |
| `spacing.24` | 96 | Splash, intro |

### 4.2 Padding estándar

| Contexto | Padding |
|---|---|
| Pantalla (horizontal) | `spacing.4` (16px) |
| Pantalla (vertical) | `spacing.4` a `spacing.6` |
| Card | `spacing.4` a `spacing.5` (16-20px) |
| Botón (horizontal) | `spacing.4` a `spacing.6` |
| Botón (vertical) | `spacing.3` a `spacing.4` |
| Input | `spacing.3` a `spacing.4` |
| Modal | `spacing.5` a `spacing.6` |
| Bottom sheet | `spacing.4` (top), aumenta abajo según contenido |

### 4.3 Gap entre elementos

| Contexto | Gap |
|---|---|
| Items en lista densa | `spacing.2` |
| Items en lista normal | `spacing.3` a `spacing.4` |
| Items en lista espaciada | `spacing.5` |
| Entre label y input | `spacing.2` |
| Entre input y mensaje de error | `spacing.1` |
| Entre secciones de pantalla | `spacing.6` a `spacing.8` |

---

## 5. Border radius

Detectado en los diseños:

| Token | Valor | Uso |
|---|---|---|
| `radii.none` | 0 | Elementos cuadrados |
| `radii.sm` | 6 | Selectores compactos (horas) |
| `radii.md` | 8 | Inputs pequeños, badges grandes |
| `radii.lg` | 12 | **Default** — botones, inputs, cards de tarjeta |
| `radii.xl` | 16 | Cards principales, modales |
| `radii.2xl` | 20 | Bottom sheets |
| `radii.3xl` | 24 | Elementos hero |
| `radii.full` | 999 | Pills, chips, avatares circulares, badges redondeados |

### 5.1 Reglas

- **Botones primarios:** `radii.lg` (12px).
- **Inputs:** `radii.lg` (12px).
- **Cards:** `radii.xl` (16px).
- **Bottom sheets / modales desde abajo:** solo bordes superiores con `radii.2xl` (20px).
- **Avatares de usuario:** `radii.full` (circular).
- **Badges de estado** ("ACTIVO", "EN LÍNEA"): `radii.full` (pill).
- **Logo de marca en cuadrado:** `radii.md` (8px).

---

## 6. Sombras (elevación)

Sistema de elevación sutil. NO usar sombras dramáticas.

| Token | Valor (iOS) | Valor (Android) | Uso |
|---|---|---|---|
| `shadow.none` | sin sombra | `elevation: 0` | Plano |
| `shadow.sm` | `0 1 2 rgba(0,0,0,0.05)` | `elevation: 1` | Elementos sutiles (card de tarjeta secundaria) |
| `shadow.md` | `0 2 4 rgba(0,0,0,0.08)` | `elevation: 3` | **Default cards** |
| `shadow.lg` | `0 4 8 rgba(0,0,0,0.10)` | `elevation: 6` | Cards flotantes (sobre el mapa) |
| `shadow.xl` | `0 8 16 rgba(0,0,0,0.12)` | `elevation: 10` | Modales, bottom sheets |
| `shadow.2xl` | `0 16 24 rgba(0,0,0,0.15)` | `elevation: 16` | Pop-ups críticos |

### 6.1 Notas técnicas

- iOS usa `shadowColor`, `shadowOffset`, `shadowOpacity`, `shadowRadius`.
- Android usa solo `elevation`.
- En el wrapper del theme, exportamos un objeto que aplica ambos según la plataforma con `Platform.select`.

---

## 7. Iconografía

### 7.1 Librería oficial

**`lucide-react-native`** como librería principal. Razones: open source, MIT, design consistente, peso bajo, usado por marcas modernas.

### 7.2 Tamaños estándar

| Token | Valor | Uso |
|---|---|---|
| `icon.xs` | 12 | Inline en texto pequeño |
| `icon.sm` | 16 | En labels, badges |
| `icon.md` | 20 | **Default** — botones, list items |
| `icon.lg` | 24 | Bottom tabs, headers |
| `icon.xl` | 32 | Estados grandes |
| `icon.2xl` | 48 | Empty states, success/error icons |
| `icon.3xl` | 64 | Hero icons |

### 7.3 Stroke width

Inter es una tipografía con stroke moderado. Para coherencia, los íconos deben usar:

- **Stroke 2** (default) en tamaños 16-32.
- **Stroke 1.5** en tamaños 48+.

### 7.4 Color de íconos

Siempre vía tokens semánticos: `icon.default`, `icon.brand`, `icon.inverse`.

### 7.5 Íconos custom de marca

Cuando lucide no tenga el ícono adecuado (rayo de marca, batería estilizada), se crean SVGs custom en `assets/images/icons/` con el mismo stroke y proporción.

---

## 8. Componentes principales

Componentes detectados en los diseños. Cada uno se documentará en detalle en su carpeta `src/components/.../<Name>/README.md` cuando se implemente.

### 8.1 Buttons

**Variantes:**

| Variante | Background | Text | Border | Uso |
|---|---|---|---|---|
| `primary` | `bg.brand` (rojo) | `text.inverse` (blanco) | none | Acción principal |
| `secondary` | `bg.inverted` (negro) | `text.inverse` (blanco) | none | Acción secundaria importante ("Volver al Mapa") |
| `outline` | transparent | `text.brand` (rojo) | `border.brand` | Acción secundaria suave ("No recibí el mensaje") |
| `ghost` | transparent | `text.brand` | none | Acción terciaria, links |
| `destructive` | `bg.brand` | `text.inverse` | none | Eliminar (igual a primary porque rojo es nuestro brand) |

**Tamaños:**

| Tamaño | Height | Padding H | Font |
|---|---|---|---|
| `sm` | 36 | 12 | `body.sm.semibold` |
| `md` | 44 | 16 | `body.md.semibold` |
| `lg` | 52 | 20 | `body.md.semibold` |
| `xl` | 60 | 24 | `body.lg.semibold` |

**Estados:**

- Default
- Pressed (background opacidad 0.85)
- Disabled (opacidad 0.4, sin pressed)
- Loading (spinner reemplaza label, mantiene altura)

**Touch target mínimo:** 44x44 (iOS) / 48x48 (Android). Padding interno se ajusta para cumplir.

### 8.2 Inputs

**Estructura:**

- Label arriba (`label.md`, color `text.secondary`).
- Campo con borde sutil, padding interno consistente.
- Mensaje de ayuda o error abajo (`body.sm`).

**Estados visuales:**

| Estado | Border | Background |
|---|---|---|
| Default | `border.default` | `bg.surface` |
| Focused | `border.brand` (con anillo) | `bg.surface` |
| Error | `error` | `error.tint` |
| Disabled | `border.default` | `bg.surfaceAlt` |
| Filled | `border.default` | `bg.surface` |

**Tamaño:** Height 48 en `md`, padding horizontal 16.

**Variantes:**

- Texto simple
- Con ícono izquierdo (search, mail, lock)
- Con ícono derecho (toggle visibility, scan QR)
- Con ambos

### 8.3 Cards

**Variantes:**

| Variante | Background | Border | Shadow |
|---|---|---|---|
| `default` | `bg.surface` (blanco) | `border.default` | `shadow.sm` |
| `elevated` | `bg.surface` | none | `shadow.md` |
| `floating` | `bg.surface` | none | `shadow.lg` |
| `inverted` | `bg.inverted` (negro) | none | `shadow.md` |
| `outlined` | transparent | `border.brand` o `border.default` | none |

**Padding interno default:** `spacing.4` a `spacing.5` (16-20px).
**Border radius default:** `radii.xl` (16px).

### 8.4 Badges / Chips

**Variantes detectadas:**

| Variante | Bg | Text | Border |
|---|---|---|---|
| `success` | `success.tint` | `success.dark` | none |
| `error` | `error.tint` | `error` | none |
| `info` | `info.tint` | `info` | none |
| `brand` | `bg.brandTint` | `text.brand` | none |
| `solid.brand` | `primary` | `neutral.0` | none |

**Forma:** `radii.full` (pill). Padding `spacing.1 spacing.3`. Tipografía `label.sm.bold`.

### 8.5 Bottom Tab Navigation

4 tabs: **INICIO, ESCANEAR, PAGOS, PERFIL**.

- Icon size: `icon.lg` (24).
- Label: `label.md` (12, peso 500, tracking 0.5).
- Activo: ícono y texto en `icon.brand` / `text.brand`.
- Inactivo: ícono y texto en `icon.default` / `text.muted`.
- Background: `bg.surface` con border-top sutil (`border.default`).
- Altura: 64-72 más safe area inferior.

### 8.6 Header / Top Bar

**Estructura típica:**

- Logo MOLTECH (compacto) centrado o izquierdo.
- Botón de regreso a la izquierda (cuando aplica).
- Ícono de notificaciones/perfil a la derecha.
- Background: `bg.surface`.
- Border-bottom sutil: `border.default`.
- Altura: 56 más safe area.

### 8.7 Banner / Alert (notification card)

Detectado en home (promoción del 20%) y en config alquiler (nota importante).

**Estructura:**

- Ícono a la izquierda (cuadrado con bg semántico).
- Texto principal + secundario al centro.
- Botón cerrar opcional a la derecha.
- Background: `bg.surface` (cards normales) o `bg.inverted` (alertas críticas como la nota de 24h).

### 8.8 Credit Card Component

Card en `bg.inverted` (negro) con:

- Estado predeterminada (badge en esquina superior derecha).
- Número enmascarado (asteriscos + últimos 4).
- Fecha de expiración.
- Logo de marca de tarjeta (Visa, Mastercard, Amex).
- Nombre del titular.
- Borde lateral rojo cuando es predeterminada.

### 8.9 Stat Card

Card pequeño con:

- Número grande (`heading.lg` o `display.sm`, color `text.brand`).
- Label abajo (`label.md.bold`, en mayúsculas).
- Background `bg.surface`, border sutil.

### 8.10 List Item

Estructura:

- Ícono o avatar a la izquierda.
- Texto principal + secundario al centro.
- Valor o chevron a la derecha.
- Padding `spacing.4`.
- Separador inferior `border.default` cuando hay múltiples.

### 8.11 Modal / Bottom Sheet

- Border radius solo arriba: `radii.2xl`.
- Drag handle de 40x4 centrado en `neutral.300`, margen vertical `spacing.3`.
- Background `bg.surface`.
- Sombra `shadow.xl`.

### 8.12 QR Scanner Frame

- 4 esquinas en color `primary`, stroke 4-6px.
- Tamaño cuadrado adaptable.
- Texto guía debajo en `body.md` color `text.inverse`.
- Background semi-transparente alrededor (overlay).

### 8.13 Selector buttons (grid)

Para selección de horas y similares:

- Cuadrados con `radii.sm`.
- Default: `bg.surface`, `border.default`.
- Selected: `border.brand` (rojo), texto `text.brand`.
- Tipografía: `body.lg` (números) + `label.sm` ("h").

---

## 9. Animaciones y transiciones

### 9.1 Duraciones

| Token | Valor | Uso |
|---|---|---|
| `duration.instant` | 0 | Sin animación |
| `duration.fast` | 150ms | Micro-interacciones (press, hover) |
| `duration.normal` | 250ms | **Default** (cambios de estado, fade) |
| `duration.slow` | 400ms | Transiciones grandes (modales, page changes) |
| `duration.slower` | 600ms | Onboarding, splash |

### 9.2 Easings

| Token | Curva | Uso |
|---|---|---|
| `easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | **Default** (Material standard) |
| `easing.decelerate` | `cubic-bezier(0, 0, 0.2, 1)` | Entradas (algo aparece) |
| `easing.accelerate` | `cubic-bezier(0.4, 0, 1, 1)` | Salidas (algo desaparece) |
| `easing.spring` | spring config | Para `react-native-reanimated` |

### 9.3 Tipos de transiciones

- **Fade:** Para cambios de contenido sutiles.
- **Slide horizontal:** Para navegación entre pantallas (Expo Router default).
- **Slide vertical:** Para modales y bottom sheets.
- **Scale + opacity:** Para entradas dramáticas (success screens).

---

## 10. Accesibilidad

### 10.1 Contraste mínimo (WCAG AA)

Todos los textos deben cumplir:

- **4.5:1** para texto < 18px.
- **3:1** para texto >= 18px o bold >= 14px.

**Combinaciones validadas:**

| Foreground | Background | Ratio | OK |
|---|---|---|---|
| `text.primary` (#000) | `bg.surface` (#FFF) | 21:1 | ✅ |
| `text.inverse` (#FFF) | `bg.brand` (#E30613) | 5.05:1 | ✅ |
| `text.brand` (#E30613) | `bg.surface` (#FFF) | 5.05:1 | ✅ |
| `text.secondary` (#757575) | `bg.surface` (#FFF) | 4.6:1 | ✅ |
| `text.muted` (#666666) | `bg.surface` (#FFF) | 5.7:1 | ✅ |

### 10.2 Touch targets

Mínimo absoluto: **44x44 puntos (iOS)** / **48x48 dp (Android)**.

Si visualmente un botón es más pequeño (ej: el de cerrar X de un banner), el área tappable invisible se extiende con `hitSlop`.

### 10.3 Tipografía mínima

- **No usar tamaños < 12px** para texto leíble.
- **Soporte de Dynamic Type** (iOS) y `fontScale` (Android) — los tokens deben respetar la configuración del usuario.

### 10.4 Reglas adicionales

- Todo elemento interactivo debe tener `accessibilityRole`.
- Todo ícono que actúa como botón debe tener `accessibilityLabel` descriptivo.
- Estados visuales (selected, disabled, error) deben acompañarse de `accessibilityState`.
- No depender solo de color: agregar ícono o texto cuando algo es "rojo = error".

---

## 11. Dark Mode

### 11.1 Estrategia

**Auto-derivado del light mode.** Los componentes solo usan tokens semánticos; el theme provider decide qué tokens fundacionales se aplican según el modo.

### 11.2 Reglas para dark mode

- **Marca se mantiene:** El `primary` (#E30613) NO cambia en dark mode.
- **Backgrounds invertidos:** Negros profundos (`secondary.900`, `secondary.800`) en lugar de blancos.
- **Texto sobre dark:** Blanco puro y grises claros.
- **Sombras casi imperceptibles:** En dark mode las sombras tradicionales no se ven bien; se reemplazan por borders sutiles (`border.default` con `secondary.700`).
- **Tints atenuados:** Los colores `primary.50` etc se reemplazan por sus equivalentes oscuros (`primary.950`).

### 11.3 Toggle

- Tres opciones: `light`, `dark`, `system` (default).
- Persistencia en MMKV bajo clave `MOLTECH_UI_THEME`.
- Cambio sin reload (provider de theme reactivo).

---

## 12. Tokens en TypeScript

Los tokens viven en `src/theme/`. Cada categoría en su archivo.

```
src/theme/
├── colors.ts          # Paleta completa (foundational + semantic)
├── typography.ts      # Familias, escala, variantes
├── spacing.ts         # Sistema 4px
├── radii.ts           # Border radius
├── shadows.ts         # Elevación con Platform.select
├── animations.ts      # Duraciones y easings
├── icons.ts           # Tamaños de íconos
└── index.ts           # Theme combinado, hook useTheme
```

Ver archivos generados (`colors.ts`, `typography.ts`, etc.) para implementación lista para pegar.

---

## 13. Sincronización con Figma

### 13.1 Cuando Figma cambie

Si el equipo de diseño ajusta colores, tipografía o spacing en Figma:

1. Actualizar tokens en `src/theme/`.
2. Actualizar este documento (`DESIGN_SYSTEM.md`).
3. PR con cambio de tokens **separado** del PR de uso.
4. Comunicar al equipo el cambio en el changelog del PR.

### 13.2 Workflow con MCP de Figma

Cuando se usa el MCP de Figma para generar componentes:

1. Claude lee el frame de Figma vía MCP.
2. Mapea automáticamente los valores que detecta a los tokens más cercanos.
3. **No genera valores hardcoded** — siempre usa tokens del theme.
4. Si encuentra un valor que no existe en tokens, propone agregarlo en lugar de hardcodearlo.

Ver skill `moltech-figma-to-component` para el protocolo detallado.

---

## 14. Checklist al implementar un componente nuevo

- [ ] No tiene colores hardcodeados.
- [ ] No tiene tamaños fuera de la escala tipográfica.
- [ ] No tiene spacing fuera del sistema 4px.
- [ ] Usa tokens semánticos, no fundacionales directos.
- [ ] Funciona en light y dark mode.
- [ ] Touch targets cumplen 44x44 mínimo.
- [ ] Contraste validado en ambos modos.
- [ ] `accessibilityRole` y `accessibilityLabel` presentes.
- [ ] Estados visuales completos (default, pressed, disabled, loading, error).
- [ ] Variantes documentadas en archivo de types.

---

## 15. Reglas para Claude y para el equipo

1. **Antes de hardcodear un color, busca si existe el token.** Probablemente sí.
2. **Si necesitas un color que no existe, primero discute si vale agregar al sistema.** No lo hardcodees y sigas adelante.
3. **Si Figma muestra un valor "raro" (ej: `#E73441`), redondea al token más cercano.** El sistema gana sobre la fidelidad pixel-perfect.
4. **Los componentes nuevos siguen el checklist de la sección 14.**
5. **Cambios al theme requieren PR aparte.** No se cambia un color "de paso" en otro PR.

---

## 16. Documentos relacionados

- `ARCHITECTURE.md` — Arquitectura por capas. Theme vive en Presentation.
- `PROJECT_STRUCTURE.md` — Dónde viven los archivos del theme (`src/theme/`).
- `CODING_STANDARDS.md` — Reglas de TypeScript, no `any`, etc.
- Skill `moltech-react-native-component` — Cómo escribir componentes que usan este sistema.
- Skill `moltech-figma-to-component` — Cómo traducir Figma a código respetando este sistema.

---

**Versión:** 1.0
**Última actualización:** Por ajustar al primer commit.
**Owner:** Equipo MOLTECH — Diseño + Frontend.
