# SECURITY.md — MOLTECH Mobile App

> Documento maestro de seguridad del cliente móvil de MOLTECH.
> Este documento define **políticas, prácticas y prohibiciones** de seguridad. Toda decisión de código que toque seguridad debe ser consistente con este documento.
> **Si una decisión choca con `ARCHITECTURE.md`, este documento gana en lo que respecta a seguridad.**

---

## 1. Contexto y modelo de amenazas

### 1.1 Qué protegemos

**Activos críticos** que esta app maneja o expone:

1. **Credenciales del usuario** (tokens de sesión, refresh tokens).
2. **Datos personales (PII):** nombre, email, teléfono, dirección, foto.
3. **Datos de pago:** tokens de la pasarela, últimos 4 dígitos de tarjeta, identificadores de transacción.
4. **Información de alquileres:** historial, ubicaciones, hábitos de uso.
5. **Identificadores del dispositivo:** push tokens, device IDs.

**Datos PCI** (números completos de tarjeta, CVV, banda magnética): **JAMÁS** son tocados por esta app. La captura ocurre en el SDK/checkout de la pasarela.

### 1.2 Adversarios considerados

El diseño de seguridad asume estos atacantes:

- **Atacante de red (MITM):** intercepta tráfico en WiFi público, redes corporativas, o ISPs hostiles.
- **Atacante con acceso físico al dispositivo:** dispositivo robado, prestado, o desbloqueado momentáneamente.
- **Atacante con dispositivo comprometido:** root/jailbreak, malware instalado por el propio usuario.
- **Atacante interno:** desarrollador, contratista o ex-empleado con acceso a código o secretos.
- **Atacante externo a la API:** intenta abusar endpoints públicos sin app válida.

### 1.3 Marco regulatorio (Colombia)

La app debe ser consistente con:

- **Ley 1581 de 2012** (Habeas Data) y Decreto 1377 de 2013 — protección de datos personales en Colombia.
- **Circular Externa 029 de 2014** de la Superintendencia Financiera (cuando aplique a la operación financiera).
- **PCI-DSS** — solo aplica indirectamente, ya que NO procesamos datos de tarjeta directamente. La pasarela es la responsable PCI.
- **GDPR** — si en algún momento hay usuarios europeos.

**Consecuencia práctica:** Toda recolección de datos personales requiere consentimiento explícito y debe tener base legal documentada en la política de privacidad.

---

## 2. Principios de seguridad

En orden de prioridad. Si dos chocan, gana el de número más bajo:

1. **Principio de menor privilegio.** Cada componente accede solo a lo mínimo que necesita.
2. **Defensa en profundidad.** Nunca depender de una sola capa de protección.
3. **Fail secure.** Si algo falla, la app se cierra hacia el estado seguro (sesión cerrada, datos no expuestos).
4. **No confiar en el cliente.** Toda validación crítica también debe ocurrir en el backend.
5. **No reinventar criptografía.** Usar bibliotecas establecidas, nunca implementar primitivas propias.
6. **Asumir compromiso.** Diseñar como si el dispositivo pudiera estar rooteado/jailbroken.
7. **Minimizar superficie.** Si un dato no es necesario, no se solicita ni se almacena.

---

## 3. Almacenamiento seguro

### 3.1 Reglas por tipo de dato

| Tipo de dato | Storage | Justificación |
|---|---|---|
| Access token JWT | **Expo SecureStore** | Encriptado por OS (Keychain iOS / Keystore Android). |
| Refresh token | **Expo SecureStore** | Igual. Mayor sensibilidad por tiempo de vida largo. |
| Datos de usuario (nombre, email) | **MMKV cifrado** | No críticos para autenticación pero son PII. |
| Token biométrico flag | **Expo SecureStore** | Booleano que indica si el usuario tiene biometría habilitada. |
| Cache de queries (TanStack) | **MMKV** | No sensible. Estaciones, tarifas, etc. |
| Preferencias UI (tema, idioma) | **MMKV** | No sensible. |
| Datos PCI (tarjeta, CVV, PIN) | **NUNCA SE ALMACENAN** | Responsabilidad de la pasarela. |
| Últimos 4 dígitos / token pasarela | **MMKV cifrado** o no almacenar (depende de UX) | No sensibles por sí solos. |
| Logs de aplicación | **Solo en memoria + Sentry con scrubbing** | No persistir logs locales con PII. |

### 3.2 Prohibiciones absolutas

- **AsyncStorage está prohibido** para datos sensibles. Solo permitido si una librería externa lo requiere internamente y no hay forma de evitarlo.
- **localStorage / sessionStorage** no aplican (son web), pero está prohibido cualquier polyfill.
- **Logs en archivo local** con tokens, contraseñas o PII.
- **Capturas automáticas de pantalla** (screen recording) durante captura de datos de pago. Implementar `FLAG_SECURE` en Android y similar en iOS donde aplique.
- **Auto-fill estándar del sistema** en campos de PIN, CVV, o códigos OTP recibidos en otra app sin validación.

### 3.3 Implementación de SecureStore

- Wrapper único en `src/storage/secure.ts`. Toda lectura/escritura pasa por ahí.
- Métodos públicos: `getToken()`, `setToken()`, `clearTokens()`, `getBiometricFlag()`, etc.
- **Nunca** se exponen las claves de SecureStore como strings sueltos en componentes.
- Las claves siguen un patrón: `MOLTECH_AUTH_ACCESS_TOKEN`, `MOLTECH_AUTH_REFRESH_TOKEN`.

### 3.4 MMKV cifrado

Para datos no críticos pero sensibles (PII, cache con datos personales):

- Una instancia de MMKV con `encryptionKey` derivada de un valor único por instalación, generado al primer arranque y guardado en SecureStore.
- Nunca compartir la misma instancia cifrada entre módulos sin justificación.

---

## 4. Autenticación y sesiones

### 4.1 Modelo: OAuth 2.0 + OIDC con backend propio

```
┌──────────┐     1. Login social    ┌─────────────────┐
│   App    │ ─────────────────────> │ Google/Facebook │
│          │ <───── ID token ─────  │  /Apple Sign-In │
│          │                        └─────────────────┘
│          │
│          │     2. Envía ID token   ┌──────────────┐
│          │ ─────────────────────>  │   Backend    │
│          │                         │   MOLTECH    │
│          │ <─ access + refresh ──  │ (Auth Server)│
└──────────┘                         └──────────────┘
```

**Patrón:**
- El proveedor externo (Google/Facebook/Apple) emite un **ID token**.
- El cliente lo envía al backend MOLTECH.
- El backend valida ese ID token contra el proveedor, crea/encuentra el usuario, y emite **sus propios JWT** (access + refresh).
- El cliente solo opera con los tokens del backend MOLTECH después de eso.

### 4.2 Tokens

| Token | Tipo | Tiempo de vida | Storage |
|---|---|---|---|
| Access token | JWT firmado | **15 minutos** | SecureStore |
| Refresh token | Opaco (no JWT) | **30 días, rotativo** | SecureStore |

**Reglas críticas:**

- El access token corto fuerza renovación frecuente y limita ventana de abuso.
- El refresh token es **rotativo**: cada uso emite uno nuevo y el anterior se invalida.
- **Detección de reuso de refresh token = revocación de toda la sesión.** Si el backend ve un refresh ya usado, invalida todos los tokens del usuario y lo fuerza a re-loguear (señal de robo).
- Tokens nunca aparecen en URLs, query params, ni logs.

### 4.3 Flujo de refresh

Implementado en interceptor de Axios (`src/api/client.ts`):

1. Request original recibe `401`.
2. Interceptor pausa requests siguientes (cola).
3. Llama a `/auth/refresh` con el refresh token.
4. Si responde 200: actualiza tokens, reintenta request original, libera cola.
5. Si responde 401/403: limpia SecureStore, dispara evento de logout global, redirige a login.

**Nunca dos refreshes en paralelo.** Mutex/promise compartida para deduplicar.

### 4.4 Login con providers externos

**Google Sign-In:** `expo-auth-session` o `@react-native-google-signin/google-signin`.
**Facebook Login:** `react-native-fbsdk-next`.
**Apple Sign-In:** **OBLIGATORIO en iOS si hay otros logins sociales** (App Store guideline 4.8). `expo-apple-authentication`.

**Reglas:**

- Solo aceptamos el ID token del provider; no aceptamos solo email + nombre (eso es trivialmente falsificable).
- Validación del ID token la hace el backend (firma, audiencia, expiración).
- Logout debe limpiar tokens del provider externo también, no solo los nuestros.

### 4.5 Logout

Debe ejecutar **en este orden**:

1. Llamar a `/auth/logout` del backend (revoca refresh token server-side).
2. Limpiar SecureStore (access + refresh tokens, datos sensibles).
3. Limpiar MMKV (cache de queries, datos del usuario).
4. Limpiar estado de Zustand (auth.store, rental-flow.store).
5. Limpiar cache de TanStack Query (`queryClient.clear()`).
6. Cerrar sesión en provider externo si aplica (Google/Facebook).
7. Navegar a `(auth)/login`.

Si alguno de los pasos 1-6 falla, **continuar con los siguientes**. La limpieza local nunca se aborta.

### 4.6 Manejo de sesión en background

- Si la app vuelve del background después de **5 minutos**, requerir re-autenticación (biométrica o PIN si está habilitada, sino access token simplemente se valida).
- Si vuelve después de **15 minutos** y el access token expiró: refresh automático silencioso si el refresh es válido.
- Si refresh expiró: forzar login.

---

## 5. Biometría (opcional, configurable por usuario)

### 5.1 Stack

`expo-local-authentication` para detección y prompt biométrico.

### 5.2 Modelo conceptual

**La biometría NO es la fuente de verdad de la autenticación.** Es un **gate adicional** sobre tokens ya válidos almacenados en SecureStore.

Flujo:
1. Usuario hace login normal (OAuth con backend).
2. Tras login exitoso, se le ofrece habilitar biometría.
3. Si acepta: se guarda un flag `biometric_enabled = true` en SecureStore.
4. La próxima vez que abra la app: si el flag está activo, se pide biometría antes de permitir uso. La biometría desbloquea el acceso al token almacenado, no genera el token.

### 5.3 Cuándo se ofrece y cuándo se exige

| Acción | Comportamiento |
|---|---|
| Abrir la app con sesión activa (flag on) | Pedir biometría. Fallback a PIN/contraseña si falla 3 veces. |
| Iniciar un alquiler | No requiere biometría (acción frecuente). |
| Confirmar un pago | **Pedir biometría siempre** si está habilitada. Si no está habilitada, pedir confirmación explícita (modal con CTA). |
| Agregar/eliminar método de pago | **Pedir biometría siempre** si está habilitada. |
| Ver historial completo de pagos | Pedir biometría si está habilitada. |
| Cambiar contraseña / email | **Pedir biometría siempre** si está habilitada. |

### 5.4 Configuración por usuario

- Toggle en pantalla de Settings: `Habilitar autenticación biométrica`.
- Activarlo requiere validar biometría en ese momento (no basta con tocar el switch).
- Desactivarlo requiere PIN o contraseña actual.

### 5.5 Fallbacks

- Siempre debe existir un fallback no-biométrico (PIN propio o contraseña de la cuenta).
- Después de **3 intentos biométricos fallidos**, deshabilitar temporalmente y pedir PIN/contraseña.
- Si el dispositivo no soporta biometría, el toggle aparece **deshabilitado** con mensaje explicativo.

### 5.6 Cambios en biometría del dispositivo

`LocalAuthentication.AuthenticationType` y `hasHardwareAsync()` se verifican en cada arranque. Si el usuario:

- **Agregó nueva biometría** (ej: nueva huella): forzar re-validación con PIN/contraseña antes de permitir uso, y re-confirmar habilitación.
- **Removió toda biometría**: el flag se desactiva automáticamente y se notifica al usuario.

---

## 6. Pagos (placeholder mientras se define pasarela)

> **Pasarela específica:** Pendiente de definir. Esta sección define el patrón general; los detalles de SDK/dominios se completan cuando se elija la pasarela.

### 6.1 Principio inviolable

**Esta app NUNCA captura, almacena, transmite, ni procesa:**

- Número completo de tarjeta (PAN).
- CVV / CVC.
- PIN de tarjeta.
- Track data / banda magnética.
- Datos completos de cuentas bancarias para débito directo (más allá del flujo controlado por la pasarela).

**Toda captura de estos datos ocurre en:**

- El SDK nativo de la pasarela (UI controlada por ellos), o
- Una WebView/redirect a su checkout hosteado.

**Lo que sí podemos almacenar/transmitir:**

- Token de la pasarela (`token_pasarela`) — referencia opaca emitida por ellos.
- Últimos 4 dígitos del PAN — público por convención.
- Tipo de tarjeta (Visa, Mastercard) — público.
- Mes/año de vencimiento — sensibles pero permitidos como referencia.
- ID de transacción / merchant_id — identificadores de auditoría.

### 6.2 Flujo seguro de captura de método de pago

```
┌──────────┐  1. User pide agregar tarjeta  ┌──────────────┐
│   App    │ ──────────────────────────────>│ SDK Pasarela │
│          │  2. Captura UI (NO nuestra UI) │  (su UI)     │
│          │ <─────────────────────────────  │              │
│          │  3. Token devuelto              │              │
│          │                                 └──────────────┘
│          │  4. Envía token + last4 + meta  ┌──────────────┐
│          │ ──────────────────────────────> │   Backend    │
│          │ <─── ID metodo_pago creado ──── │   MOLTECH    │
└──────────┘                                 └──────────────┘
```

**Nunca:**
- Pasamos por nuestro estado de Zustand campos de tarjeta sin tokenizar.
- Logueamos respuestas del SDK de pasarela completas (pueden contener datos sensibles según implementación).
- Reusamos un token de pasarela en otro contexto que no sea cobro autorizado.

### 6.3 Confirmación de cobro

- Toda iniciación de cobro requiere **confirmación explícita del usuario** (botón con monto visible).
- Si biometría está habilitada, se solicita **antes** del cobro.
- El estado de "cobro en proceso" debe ser **idempotente**: si la app se cierra entre el clic y la respuesta, no se puede cobrar dos veces. Se maneja con un `idempotency_key` enviado al backend.

### 6.4 Validación de webhooks de pasarela (responsabilidad backend)

Aunque es responsabilidad del backend, se documenta porque la app depende de eso:

- Webhook de la pasarela debe validarse por **firma** (HMAC con secreto compartido).
- Estados posibles que la app debe manejar: `pendiente`, `aprobado`, `rechazado`, `reembolsado`, `error`.
- La app **nunca** asume que un pago fue exitoso solo por respuesta del SDK; espera confirmación por consulta o push del backend.

### 6.5 Deep linking de retorno

Si la pasarela usa redirect (en lugar de SDK puro):

- Esquema único: `moltech://payment/result?ref=<id>&status=<state>`.
- **Validación obligatoria** del parámetro `ref` contra el ID de transacción que la app inició. Si no coincide, ignorar.
- Nunca confiar en el `status` de la URL; siempre re-consultar al backend para confirmar.

---

## 7. Comunicaciones de red

### 7.1 TLS

- **TLS 1.2 mínimo, TLS 1.3 preferido.** Configurado a nivel de OS y por las librerías HTTP.
- HTTP plano **prohibido en producción**. Cualquier intento de conexión sin TLS debe fallar.
- En `app.config.ts`: `ios.infoPlist.NSAppTransportSecurity` con `NSAllowsArbitraryLoads: false`.
- En Android: `network_security_config.xml` con `cleartextTrafficPermitted="false"` para el dominio de producción.

### 7.2 Certificate pinning

**Habilitado en producción.** Deshabilitado en development y staging para facilitar herramientas de debugging.

- Pinning de los certificados (o public keys) del backend MOLTECH y de la pasarela de pagos.
- Pin de **2 certificados al menos** (primario + backup) para no bloquear la app si rota uno.
- Implementación vía `react-native-ssl-pinning` o equivalente nativo.
- Falla de pinning = la app no permite la operación. **No hay fallback inseguro.**

**Proceso de rotación de pines:**
1. Agregar el nuevo pin al app antes de rotar el certificado servidor.
2. Publicar nueva versión de la app con ambos pines.
3. Esperar adopción mínima del 95%.
4. Rotar certificado en servidor.
5. En siguiente release, remover pin antiguo.

### 7.3 Dominios permitidos

- Una lista explícita de dominios permitidos (`allowlist`) en configuración.
- Toda llamada a un dominio fuera de la lista debe loggearse y bloquearse.
- Recursos externos (imágenes, fuentes) deben venir de CDNs autorizados.

### 7.4 Headers de seguridad

Toda request debe incluir:

- `Authorization: Bearer <jwt>`
- `X-Client-Version: <app_version>` — para que el backend pueda forzar actualizaciones.
- `X-Platform: ios|android`
- `X-Device-Id: <id>` — para detección de anomalías (responsabilidad del backend).

Nunca incluir:
- Datos sensibles en headers personalizados.
- Tokens en `Referer` o cualquier header derivado.

---

## 8. Validación de entrada

### 8.1 Toda entrada externa se valida con Zod

**Tres puntos de validación obligatorios:**

1. **Inputs del usuario:** validados con `react-hook-form` + `zod` antes de cualquier procesamiento.
2. **Respuestas de API:** validadas con `zod` antes de pasar a TanStack Query / componentes.
3. **Deep links / parámetros de URL:** validados antes de actuar sobre ellos.

### 8.2 Reglas

- Una respuesta API que no pase Zod **no se consume**: se loguea y se trata como error.
- Inputs del usuario nunca se concatenan a strings sin sanitización (logs, mensajes).
- Identificadores que vienen del exterior (deep link, push notification) se validan contra UUIDs/formatos esperados antes de usarse en navegación o queries.

### 8.3 Prevención de inyección

Aunque la app no consulta DBs directamente:

- **Nunca construir URLs concatenando input del usuario sin encoding.**
- WebViews (si se usan) tienen `javaScriptEnabled` solo cuando es estrictamente necesario y con `originWhitelist` estricto.
- No usar `dangerouslySetInnerHTML` ni equivalentes RN.

---

## 9. Detección de entornos comprometidos

### 9.1 Jailbreak / Root detection

Implementado vía `jail-monkey` o equivalente. Se ejecuta al arranque de la app.

| Resultado | Acción |
|---|---|
| Dispositivo limpio | Operación normal. |
| Jailbreak/Root detectado | Mostrar advertencia. **Bloquear capacidad de pago.** Permitir resto de funciones (consulta de estaciones, historial). |
| Emulador detectado en producción | Bloquear app. Mensaje explicativo. |
| Hooking framework (Frida, Xposed) detectado | Bloquear app. |

### 9.2 Estrategia de respuesta

**No bloqueamos toda la app por jailbreak.** La razón: muchos usuarios técnicos tienen dispositivos modificados sin intención maliciosa. Pero **bloqueamos pagos** porque ahí el riesgo es real.

Esta política se puede endurecer si la operación lo exige.

### 9.3 Anti-tampering

- **Code signing válido** en cada build (automático por EAS).
- Verificación de integridad del bundle al inicio (hashes esperados).
- Si en runtime se detecta que módulos críticos fueron parcheados, bloquear app.

---

## 10. Logs, errores y observabilidad

### 10.1 Logs locales

- En desarrollo: `console.log` permitido para debugging.
- En producción: **prohibido `console.log`**. Linter lo enforza.
- Wrapper de logging propio (`src/utils/logger.ts`) con niveles: `debug`, `info`, `warn`, `error`.
- Solo `warn` y `error` se envían a Sentry en producción.

### 10.2 PII en logs — PROHIBIDO

**Antes de loggear cualquier objeto, debe pasar por `scrub()`** que remueve campos sensibles:

- `password`, `password_hash`
- `token`, `access_token`, `refresh_token`, `id_token`
- `cvv`, `cvc`, `pan`, `card_number`
- `email`, `telefono` (en logs de error técnicos; en eventos de negocio sí pueden ir, justificado)
- `direccion`
- Cualquier campo con patrón de tarjeta (regex de PAN)

### 10.3 Sentry

- Configurado con `beforeSend` que aplica scrubbing.
- DSN específico por ambiente.
- Sample rate ajustado (no 100% en producción para controlar costos y ruido).
- **Source maps subidos en build de release** para stack traces legibles.
- Breadcrumbs no incluyen PII.

### 10.4 Eventos de negocio (analytics)

- Wrapper propio (`src/utils/analytics.ts`), no SDK de analytics directo en componentes.
- Eventos categorizados: `auth`, `rental`, `payment`, `navigation`.
- Validación de payload antes de enviar (no enviar PII inadvertidamente).

---

## 11. Configuración y secretos

### 11.1 Tres ambientes

| Ambiente | Descripción |
|---|---|
| `development` | Local + dispositivos de desarrollo. Sin pinning. Logs verbosos. |
| `staging` | Backend de pruebas. Sin pinning. Datos sintéticos. |
| `production` | Backend real. Pinning activo. Logs mínimos. |

Cada ambiente tiene su propio bundle ID (`com.moltech.app`, `com.moltech.app.staging`, etc.) para poder coexistir en el mismo dispositivo.

### 11.2 Variables de entorno

- **Públicas** (cliente): prefijo `EXPO_PUBLIC_`. Visibles en el bundle. Solo URLs y flags no sensibles.
- **Privadas** (build time): EAS Secrets. Nunca commiteadas. Nunca expuestas al cliente.

**Prohibido:**
- API keys de pasarela en código cliente sin tokenización adecuada.
- Secretos de backend en cliente (los SDKs de pagos usan claves públicas específicas para móvil).
- Credenciales en `app.config.ts` sin pasar por `process.env`.

### 11.3 Rotación de secretos

- Cualquier secreto sospechoso de exposición se rota **inmediatamente**.
- Proceso de rotación documentado por servicio en `.eas-secrets.md` (no commiteado).

---

## 12. Política de actualización forzada

La app debe poder forzar actualización por dos vías:

### 12.1 Soft update (recomendado)

- Banner persistente en la app.
- Permite seguir usando, pero recuerda actualizar.
- Para nuevas features no críticas.

### 12.2 Hard update (obligatorio)

- Pantalla bloqueante. No se puede usar la app.
- Botón a la store correspondiente.
- Se activa por dos razones:
  1. **Seguridad:** versión con vulnerabilidad conocida.
  2. **Compatibilidad de API:** versión incompatible con backend.

### 12.3 Mecanismo

- Backend expone `/version-check` con la versión mínima soportada.
- App consulta al arranque y compara con su `app_version`.
- Caché de 1 hora para evitar llamadas excesivas.

---

## 13. Privacidad y consentimiento

### 13.1 Permisos de plataforma

Solo se piden los necesarios y con justificación clara en el momento adecuado (no todos al inicio):

| Permiso | Cuándo | Justificación |
|---|---|---|
| Ubicación (foreground) | Al abrir el mapa | Mostrar estaciones cercanas. |
| Cámara | Al escanear QR | Inicio de alquiler. |
| Notificaciones | Después de primer alquiler | Estado del alquiler. |
| Biometría | Al activar el toggle | Autenticación segura. |

**Nunca pedir permisos al arranque sin contexto.** Educar primero, pedir después.

### 13.2 Política de privacidad

- Disponible siempre desde Settings.
- Aceptación explícita en registro (checkbox separado del de Términos).
- Versionada: si cambia, se solicita re-aceptación.

### 13.3 Derechos del usuario (Habeas Data)

La app debe permitir:

- Solicitar copia de sus datos (vía soporte o función in-app).
- Solicitar eliminación de cuenta y datos asociados.
- Corregir datos personales.
- Revocar consentimientos específicos (notificaciones, marketing).

---

## 14. Política de eliminación de cuenta

**Requerimiento de App Store** (guideline 5.1.1) y **buena práctica** general.

- Disponible desde Settings → Cuenta → Eliminar cuenta.
- Confirmación con biometría/contraseña.
- Período de gracia de **30 días** durante los cuales el usuario puede reactivar.
- Después de 30 días, eliminación efectiva (datos personales borrados, registros financieros retenidos por obligación legal con anonymización).

---

## 15. Respuesta a incidentes

### 15.1 Detección

Eventos que disparan alertas:

- Picos anómalos de errores de autenticación.
- Reuso de refresh tokens detectado.
- Falla masiva de certificate pinning (posible MITM en alguna red).
- Incremento súbito de transacciones rechazadas.

### 15.2 Acciones automáticas (cliente)

- Auto-logout si falla validación de integridad.
- Bloqueo de pagos si jailbreak detectado.
- Banner global si versión está marcada como insegura.

### 15.3 Comunicación

Plan documentado en `INCIDENT_RESPONSE.md` (separado, fuera del scope de este documento). Incluye:

- Quién comunica al usuario y por qué canal.
- Cuándo se notifica a la SuperFinanciera (si aplica).
- Cuándo se notifica a la SIC (Habeas Data).

---

## 16. Checklist de seguridad por release

Antes de cada release a producción, verificar:

- [ ] Source maps subidos a Sentry, no incluidos en el bundle.
- [ ] Variables de producción en EAS Secrets (no en `.env`).
- [ ] Certificate pinning activo y pines actuales.
- [ ] Logs verbosos deshabilitados (`__DEV__` checks).
- [ ] Permisos del manifiesto/Info.plist revisados (no pedimos más de lo necesario).
- [ ] Versión mínima soportada actualizada en backend si aplica.
- [ ] Tests de seguridad pasaron (validación de tokens, scrubbing de logs, refresh flow).
- [ ] Auditoría de dependencias (`npm audit`, Dependabot) sin vulnerabilidades críticas.
- [ ] Política de privacidad y términos consistentes con la versión.

---

## 17. Reglas para Claude y para el equipo

Cuando escribas código en este proyecto:

1. **Antes de loggear, scrubbing.** Sin excepciones.
2. **Antes de almacenar, clasifica el dato.** Si es sensible, SecureStore o MMKV cifrado.
3. **Antes de hacer fetch, valida con Zod la respuesta.** Si no pasa, error.
4. **Antes de aceptar un parámetro de URL/deep link, validar formato y origen.**
5. **Si vas a tocar datos de pago, lee la sección 6 completa primero.**
6. **Si dudas si algo es seguro, asume que no lo es y consulta.**
7. **Cualquier excepción a estas reglas requiere PR aparte con justificación documentada.**

---

## 18. Documentos relacionados

- `ARCHITECTURE.md` — Arquitectura general (Layered Architecture).
- `API_CONTRACT.md` (próximo) — Endpoints y contratos de seguridad de cada uno.
- `INCIDENT_RESPONSE.md` (futuro) — Plan de respuesta a incidentes.
- Policy de privacidad pública (legal, fuera del repo de código).

---

## 19. Glosario

- **PCI-DSS**: Payment Card Industry Data Security Standard. Obligatorio para quien procesa datos de tarjeta. No nos aplica directamente porque no procesamos datos de tarjeta.
- **PII**: Personally Identifiable Information. Datos que identifican a una persona.
- **MITM**: Man-in-the-Middle. Atacante que intercepta comunicaciones.
- **JWT**: JSON Web Token. Formato estándar para tokens firmados.
- **OIDC**: OpenID Connect. Capa de identidad sobre OAuth 2.0.
- **Certificate pinning**: Técnica de hard-codear el certificado esperado del servidor en el cliente.
- **Idempotency key**: Identificador único de operación que permite reintentos sin efectos duplicados.
- **Habeas Data (Ley 1581)**: Marco legal colombiano de protección de datos personales.

---

## 20. Variables de entorno y configuración pública

### 20.1. Convención de Expo para variables de entorno

Expo SDK 49+ requiere prefijo `EXPO_PUBLIC_` para variables de entorno que se inyectan al cliente en build time. Las variables sin ese prefijo NO son accesibles desde el código del cliente.

**Reglas:**

| Tipo de valor | Convención | Ubicación |
|---------------|------------|-----------|
| URL del API público | `EXPO_PUBLIC_API_BASE_URL` | `.env` (gitignored) |
| Sentry DSN | `EXPO_PUBLIC_SENTRY_DSN` | `.env` (gitignored) |
| Feature flags | `EXPO_PUBLIC_FEATURE_<NAME>` | `.env` (gitignored) |
| Keys de servicios públicos | `EXPO_PUBLIC_<SERVICE>_KEY` | `.env` (gitignored) |
| Secrets backend (DB password, etc.) | NO van al cliente | Variables del servidor backend, fuera de este repo |

### 20.2. Archivos `.env`

- `.env` — valores reales. NUNCA commiteado. Listado en `.gitignore`.
- `.env.example` — plantilla con valores de ejemplo (no reales). SÍ commiteado. Cualquier desarrollador clona el repo, copia `.env.example` a `.env`, y completa con sus valores locales.
- `.env.production` / `.env.staging` — gestionados vía EAS Secrets, no versionados.

### 20.3. Acceso desde el código

Las variables se leen vía `process.env.EXPO_PUBLIC_*`:

```typescript
const baseURL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';
```

Siempre proveer un fallback razonable para desarrollo local. NO leer variables de entorno desde componentes — solo desde `src/config/`.

### 20.4. Aclaración importante: lo "público" del prefijo

El prefijo `EXPO_PUBLIC_` significa que el valor **se incluye en el bundle JavaScript** y por lo tanto puede ser visto por cualquier persona que inspeccione el bundle de la app. Esto está bien para:

- URLs de API (no es secreto).
- DSNs de Sentry (públicos por diseño).
- Identificadores de servicios públicos.

**NUNCA usar `EXPO_PUBLIC_` para:**
- Passwords.
- API keys que dan acceso de admin.
- Claves privadas (RSA, JWT signing, etc.).
- Datos de pago.

Esos valores DEBEN vivir solo en el backend.

---

**Versión:** 1.0
**Última actualización:** Por ajustar al primer commit.
**Owner:** Equipo MOLTECH — Seguridad.
**Revisión obligatoria cada:** 6 meses o al cambiar pasarela / proveedor de auth.
