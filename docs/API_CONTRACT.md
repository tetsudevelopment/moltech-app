# API_CONTRACT.md — MOLTECH Backend API

> Contrato del API REST entre el cliente móvil MOLTECH y su backend.
> Este documento es la **fuente de verdad** del contrato. El backend implementa según este documento; el cliente consume según este documento. Cualquier divergencia es un bug.
>
> **Estado:** Especificación. Backend aún no implementado. Esta especificación se desarrolla con enfoque **API-first**: la app móvil se construye contra mocks que cumplen este contrato, en paralelo al backend.

---

## 1. Principios

### 1.1 Estilo arquitectónico

- **REST sobre HTTP/JSON.** No GraphQL, no gRPC, no SOAP.
- Recursos identificados por URLs jerárquicas y verbos HTTP estándar.
- Stateless: cada request lleva toda la información necesaria (token + payload).

### 1.2 Decisiones fundacionales

| Decisión | Valor |
|---|---|
| Formato de payload | `application/json` |
| Encoding | `UTF-8` |
| Naming en JSON | `camelCase` |
| Naming en URLs | `kebab-case` (ej: `/payment-methods`) |
| Identificadores | `UUID v4` (consistente con DB) |
| Fechas | `ISO 8601` con timezone (`2026-04-15T14:30:00.000-05:00`) |
| Decimales | `string` (evitar pérdida de precisión en JS — ej: `"5000.50"` no `5000.50`) |
| Booleanos | `true` / `false` (no `0` / `1`, no `"true"` / `"false"`) |
| Versionado | URL: `/api/v1/...` |

### 1.3 Por qué camelCase y no snake_case

La DB está en snake_case (correcto para SQL). El backend transforma a camelCase al serializar JSON. Esto evita que cada cliente (móvil, web, partners) tenga que transformar. **Un solo lugar de mapeo: el backend.**

### 1.4 Por qué decimales como string

JavaScript usa float de 64 bits. `0.1 + 0.2` da `0.30000000000000004`. Para dinero esto es inaceptable. Solución estándar: serializar montos como string y usar una librería de decimal en el cliente (`decimal.js` o `big.js`).

---

## 2. Estructura de respuestas (Envelope)

### 2.1 Forma estándar

**Toda respuesta del API** sigue este envelope:

```json
{
  "data": <objeto | array | null>,
  "meta": <objeto | null>,
  "error": <objeto | null>
}
```

**Reglas:**

- En respuestas exitosas: `data` está presente, `error` es `null`.
- En respuestas de error: `error` está presente, `data` es `null`.
- `meta` es opcional y se usa para paginación, totales, etc.
- **Nunca** `data` y `error` presentes simultáneamente.

### 2.2 Ejemplo: respuesta exitosa simple

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombres": "Juan",
    "apellidos": "Pérez",
    "email": "juan@example.com"
  },
  "meta": null,
  "error": null
}
```

### 2.3 Ejemplo: respuesta exitosa con paginación

```json
{
  "data": [
    { "id": "...", "nombre": "Estación Centro" },
    { "id": "...", "nombre": "Estación Norte" }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 47,
      "totalPages": 3,
      "hasNext": true,
      "hasPrevious": false
    }
  },
  "error": null
}
```

### 2.4 Ejemplo: respuesta de error

```json
{
  "data": null,
  "meta": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "El email es inválido.",
    "details": [
      { "field": "email", "issue": "format" }
    ],
    "requestId": "req_01HKQX...",
    "timestamp": "2026-04-15T14:30:00.000-05:00"
  }
}
```

---

## 3. Códigos HTTP

### 3.1 Códigos usados

| Código | Cuándo |
|---|---|
| `200 OK` | Operación exitosa con respuesta. |
| `201 Created` | Recurso creado. Devuelve el recurso en `data`. |
| `204 No Content` | Operación exitosa sin contenido (raro, preferimos 200 con `data: null`). |
| `400 Bad Request` | Payload mal formado o falta campo requerido. |
| `401 Unauthorized` | Token ausente, inválido o expirado. |
| `403 Forbidden` | Token válido, pero el usuario no tiene permiso. |
| `404 Not Found` | Recurso no existe. |
| `409 Conflict` | Conflicto de estado (ej: alquiler activo cuando se intenta iniciar otro). |
| `422 Unprocessable Entity` | Payload bien formado pero falla validación de negocio. |
| `429 Too Many Requests` | Rate limit excedido. |
| `500 Internal Server Error` | Error inesperado del backend. |
| `503 Service Unavailable` | Servicio no disponible (mantenimiento o sobrecarga). |

### 3.2 Códigos NO usados

- `301`, `302`, `303`, `307`, `308`: el API no redirecciona.
- `418`, `451`: no aplican.
- `405 Method Not Allowed`: respondemos `404` si el endpoint+método no existe.

---

## 4. Códigos de error (campo `error.code`)

Independientes del HTTP status. Permiten al cliente diferenciar errores de negocio sin parsear strings.

### 4.1 Convención de naming

`SCREAMING_SNAKE_CASE`. Categorizados por prefijo cuando aplique.

### 4.2 Catálogo

| Código | HTTP | Significado |
|---|---|---|
| `VALIDATION_ERROR` | 400 / 422 | Falla de validación en input. `details` contiene campos. |
| `INVALID_CREDENTIALS` | 401 | Email/contraseña incorrectos. |
| `TOKEN_EXPIRED` | 401 | Access token expiró. Cliente debe refrescar. |
| `TOKEN_INVALID` | 401 | Token mal formado o firma inválida. |
| `REFRESH_TOKEN_REUSED` | 401 | Refresh token usado dos veces. Sesión revocada. |
| `EMAIL_ALREADY_EXISTS` | 409 | Email ya registrado. |
| `PHONE_ALREADY_EXISTS` | 409 | Teléfono ya registrado. |
| `USER_NOT_VERIFIED` | 403 | Usuario debe verificar email/teléfono primero. |
| `USER_SUSPENDED` | 403 | Cuenta suspendida. |
| `RESOURCE_NOT_FOUND` | 404 | Recurso solicitado no existe. |
| `STATION_OFFLINE` | 422 | Estación no disponible operativamente. |
| `STATION_EMPTY` | 422 | No hay power banks disponibles en la estación. |
| `POWER_BANK_UNAVAILABLE` | 422 | Power bank específico no está disponible. |
| `RENTAL_ALREADY_ACTIVE` | 409 | Usuario ya tiene un alquiler activo. |
| `RENTAL_NOT_ACTIVE` | 422 | Operación requiere alquiler activo y no hay. |
| `RENTAL_LIMIT_EXCEEDED` | 429 | Usuario excedió límite de alquileres en periodo. |
| `PAYMENT_METHOD_INVALID` | 422 | Método de pago no válido o vencido. |
| `PAYMENT_DECLINED` | 422 | Pasarela rechazó el cobro. `details.gatewayCode` con detalle. |
| `PAYMENT_GATEWAY_ERROR` | 502 | Pasarela no respondió o respondió error. |
| `COUPON_INVALID` | 422 | Cupón no existe o no aplica. |
| `COUPON_EXPIRED` | 422 | Cupón vencido. |
| `COUPON_EXHAUSTED` | 422 | Usos máximos del cupón alcanzados. |
| `RATE_LIMITED` | 429 | Demasiadas requests. `details.retryAfter` en segundos. |
| `INTERNAL_ERROR` | 500 | Error inesperado. `requestId` para soporte. |
| `MAINTENANCE` | 503 | Servicio en mantenimiento. |
| `VERSION_UNSUPPORTED` | 426 | Cliente debe actualizar versión. |

### 4.3 Estructura de `details`

Varía según el código. Siempre es un array o un objeto, nunca string.

**Para `VALIDATION_ERROR`:**
```json
"details": [
  { "field": "email", "issue": "format" },
  { "field": "password", "issue": "min_length", "value": 6, "expected": 8 }
]
```

**Para `PAYMENT_DECLINED`:**
```json
"details": {
  "gatewayCode": "INSUFFICIENT_FUNDS",
  "gatewayMessage": "Saldo insuficiente"
}
```

---

## 5. Autenticación

### 5.1 Esquema

`Authorization: Bearer <accessToken>` en todas las requests autenticadas.

### 5.2 Endpoints públicos (sin token)

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/social-login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `POST /api/v1/auth/verify-email`
- `POST /api/v1/auth/verify-phone`
- `GET  /api/v1/health`
- `GET  /api/v1/version-check`

### 5.3 Headers obligatorios en todas las requests

| Header | Valor | Notas |
|---|---|---|
| `Content-Type` | `application/json` | En requests con body. |
| `Accept` | `application/json` | Siempre. |
| `X-Client-Version` | Versión de la app (`1.4.2`) | Para forzar update si aplica. |
| `X-Platform` | `ios` o `android` | Para analítica y compatibilidad. |
| `X-Device-Id` | UUID estable por instalación | Para anti-fraude. |
| `Accept-Language` | `es-CO`, `en-US`, etc. | Para localización de errores. |
| `Authorization` | `Bearer <token>` | En endpoints autenticados. |

### 5.4 Idempotencia

Operaciones que crean recursos o cobran requieren header `Idempotency-Key`:

- `POST /api/v1/rentals` (iniciar alquiler)
- `POST /api/v1/payments` (iniciar cobro)
- `POST /api/v1/payment-methods` (agregar método)

Valor: UUID generado por el cliente. El backend deduplica por (usuario, idempotency-key) durante 24h.

---

## 6. Paginación, filtrado y ordenamiento

### 6.1 Paginación

**Estilo:** offset-based con `page` y `pageSize`.

**Query params:**

- `page` (entero, default `1`, mínimo `1`)
- `pageSize` (entero, default `20`, máximo `100`)

**Respuesta:** envelope con `meta.pagination` (ver sección 2.3).

### 6.2 Filtrado

Query params específicos por endpoint, documentados endpoint por endpoint.

Convención general:

- Filtros simples: `?estado=activo`
- Filtros múltiples: `?estado=activo,finalizado` (CSV)
- Rangos: `?fechaDesde=2026-01-01&fechaHasta=2026-01-31`
- Búsqueda: `?q=termino` (busca en campos relevantes del recurso)

### 6.3 Ordenamiento

Query param `sort`. Default por endpoint. Prefijo `-` para descendente.

Ejemplos:
- `?sort=fechaCreacion` (ascendente)
- `?sort=-fechaCreacion` (descendente)
- `?sort=ciudad,-fechaCreacion` (múltiple)

### 6.4 Selección de campos (sparse fieldsets)

Opcional, no obligatorio en MVP. Si se implementa después: `?fields=id,nombres,email`.

---

## 7. Endpoints

> Esta sección describe los endpoints más importantes. La especificación completa con todos los campos vivirá en `openapi.yaml` (próximo).

### 7.1 Auth

#### `POST /api/v1/auth/register`

Registro con email/contraseña.

**Request:**
```json
{
  "nombres": "Juan",
  "apellidos": "Pérez",
  "email": "juan@example.com",
  "telefono": "+573001234567",
  "password": "SuperSecure123!",
  "aceptaPolitica": true
}
```

**Response 201:**
```json
{
  "data": {
    "user": { /* objeto user */ },
    "accessToken": "eyJhbG...",
    "refreshToken": "rt_01HKQ..."
  },
  "meta": null,
  "error": null
}
```

**Errores posibles:** `VALIDATION_ERROR`, `EMAIL_ALREADY_EXISTS`, `PHONE_ALREADY_EXISTS`.

#### `POST /api/v1/auth/login`

Login con email/contraseña.

**Request:**
```json
{
  "email": "juan@example.com",
  "password": "SuperSecure123!"
}
```

**Response 200:** igual que register.

**Errores:** `INVALID_CREDENTIALS`, `USER_SUSPENDED`, `USER_NOT_VERIFIED`.

#### `POST /api/v1/auth/social-login`

Login con provider externo (Google, Facebook, Apple).

**Request:**
```json
{
  "provider": "google",
  "idToken": "eyJhbG..."
}
```

**Response 200:**
```json
{
  "data": {
    "user": { /* objeto user */ },
    "accessToken": "...",
    "refreshToken": "...",
    "isNewUser": true
  },
  "meta": null,
  "error": null
}
```

**Notas:**
- El backend valida el `idToken` contra el provider antes de emitir tokens propios.
- `isNewUser: true` indica que se creó cuenta nueva (cliente puede mostrar onboarding).

#### `POST /api/v1/auth/refresh`

Refresh de access token.

**Request:**
```json
{ "refreshToken": "rt_01HKQ..." }
```

**Response 200:**
```json
{
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "rt_01HKR..."
  },
  "meta": null,
  "error": null
}
```

**Notas:**
- Refresh es **rotativo**: el viejo se invalida, el nuevo es el único válido.
- Si se detecta reuso del refresh viejo: revoca toda la sesión y responde `REFRESH_TOKEN_REUSED`.

#### `POST /api/v1/auth/logout`

**Request:** sin body.
**Response 200:** `{ "data": null, "meta": null, "error": null }`.

Invalida el refresh token server-side.

### 7.2 Usuarios

#### `GET /api/v1/users/me`

Devuelve el usuario autenticado.

#### `PATCH /api/v1/users/me`

Actualiza datos del usuario. Acepta solo campos modificables.

**Request:**
```json
{
  "nombres": "Juan Carlos",
  "ciudad": "Medellín"
}
```

#### `DELETE /api/v1/users/me`

Inicia el proceso de eliminación de cuenta (período de gracia de 30 días).

#### `POST /api/v1/users/me/verify-email`

Solicita reenvío de código de verificación.

### 7.3 Estaciones

#### `GET /api/v1/stations`

Lista estaciones.

**Query params:**
- `ciudad` (filtro)
- `estado` (filtro)
- `latitud`, `longitud`, `radioKm` (búsqueda geográfica)
- `disponibles` (booleano: solo con power banks disponibles)
- Paginación estándar.

#### `GET /api/v1/stations/{id}`

Detalle de una estación, incluyendo cantidad de power banks disponibles en tiempo real.

### 7.4 Alquileres

#### `POST /api/v1/rentals`

Inicia un alquiler.

**Headers:** `Idempotency-Key` obligatorio.

**Request:**
```json
{
  "estacionId": "uuid...",
  "powerBankId": "uuid...",
  "duracionHorasEstimada": 3,
  "metodoPagoId": "uuid...",
  "cuponId": "uuid... | null"
}
```

**Response 201:**
```json
{
  "data": {
    "rental": { /* objeto rental */ },
    "payment": { /* objeto payment con estado */ }
  }
}
```

**Errores:** `STATION_OFFLINE`, `POWER_BANK_UNAVAILABLE`, `RENTAL_ALREADY_ACTIVE`, `PAYMENT_DECLINED`, `COUPON_INVALID`.

#### `GET /api/v1/rentals/me`

Lista alquileres del usuario. Filtros por `estado`, fecha, etc.

#### `GET /api/v1/rentals/me/active`

Devuelve el alquiler activo del usuario, o `data: null` si no hay.

#### `GET /api/v1/rentals/{id}`

Detalle de un alquiler específico.

#### `POST /api/v1/rentals/{id}/finalize`

Finaliza un alquiler (devuelve power bank). Calcula costo final y cobra diferencia/penalización si aplica.

### 7.5 Métodos de pago

#### `GET /api/v1/payment-methods`

Lista los métodos de pago del usuario.

#### `POST /api/v1/payment-methods`

Agrega un nuevo método. **El número de tarjeta NUNCA se manda al backend MOLTECH.** Lo que se manda es el token tokenizado por la pasarela.

**Request:**
```json
{
  "tipo": "visa",
  "nombreTitular": "JUAN PEREZ",
  "ultimos4Digitos": "4242",
  "mesVencimiento": 12,
  "anioVencimiento": 28,
  "tokenPasarela": "tok_xyz_de_la_pasarela",
  "esPredeterminada": true
}
```

#### `DELETE /api/v1/payment-methods/{id}`

Elimina un método de pago. Si era predeterminado, no quita la marca de "predeterminado" automáticamente — el cliente debe definir otro.

#### `PATCH /api/v1/payment-methods/{id}/set-default`

Marca como predeterminado.

### 7.6 Pagos

#### `GET /api/v1/payments`

Historial de pagos del usuario.

#### `GET /api/v1/payments/{id}`

Detalle de un pago.

#### `POST /api/v1/payments/{id}/retry`

Reintenta un pago fallido. Idempotente (mismo idempotency-key reusable).

### 7.7 Cupones

#### `POST /api/v1/coupons/validate`

Valida si un cupón aplica para el usuario actual.

**Request:**
```json
{ "codigo": "DESCUENTO20" }
```

**Response 200:**
```json
{
  "data": {
    "valido": true,
    "cupon": { /* objeto cupon con descuento, etc */ }
  }
}
```

**Errores:** `COUPON_INVALID`, `COUPON_EXPIRED`, `COUPON_EXHAUSTED`.

### 7.8 Notificaciones

#### `GET /api/v1/notifications`

Lista notificaciones del usuario.

#### `PATCH /api/v1/notifications/{id}/read`

Marca como leída.

#### `PATCH /api/v1/notifications/read-all`

Marca todas como leídas.

### 7.9 Sistema

#### `GET /api/v1/health`

**Response 200:**
```json
{
  "data": {
    "status": "ok",
    "timestamp": "2026-04-15T14:30:00.000-05:00"
  }
}
```

#### `GET /api/v1/version-check`

**Query params:** `platform`, `version`.

**Response 200:**
```json
{
  "data": {
    "supported": true,
    "minimumVersion": "1.0.0",
    "latestVersion": "1.4.2",
    "updateRequired": false,
    "updateRecommended": true,
    "storeUrl": "https://..."
  }
}
```

---

## 8. Webhooks de la pasarela (responsabilidad del backend)

> El cliente móvil **no recibe webhooks directamente**. Los webhooks van de la pasarela al backend MOLTECH. El cliente se entera vía:
> - Push notification del backend.
> - Polling de `/api/v1/payments/{id}` o `/api/v1/rentals/me/active`.
> - Re-fetch al volver a foreground.

Esta sección documenta lo que el backend debe procesar y cómo el cliente reacciona.

### 8.1 Eventos esperados de la pasarela

- `payment.approved` → backend marca `pagos.estado = 'aprobado'`, dispara push.
- `payment.declined` → idem con `rechazado`.
- `payment.refunded` → idem con `reembolsado`.
- `payment.error` → idem con `error`.

### 8.2 Reacción del cliente

Cuando recibe push de pago:

1. Invalida queries relacionadas (`['payments', paymentId]`, `['rentals', 'active']`).
2. TanStack Query refetchea automáticamente.
3. UI se actualiza con el nuevo estado.

### 8.3 Validación

- El backend **debe validar la firma del webhook** (HMAC con secreto compartido con la pasarela).
- El cliente **nunca confía** en la respuesta del SDK móvil de pasarela; espera confirmación del backend.

---

## 9. Rate limiting

### 9.1 Límites por endpoint (propuesta)

| Endpoint | Límite |
|---|---|
| `POST /auth/login` | 5 intentos / 15 minutos por IP + email |
| `POST /auth/register` | 3 intentos / hora por IP |
| `POST /auth/refresh` | 10 / minuto por usuario |
| `GET /stations` | 60 / minuto por usuario |
| `POST /rentals` | 10 / hora por usuario |
| `POST /payments/.../retry` | 3 / hora por payment |
| Resto | 120 / minuto por usuario |

### 9.2 Respuesta cuando se excede

```json
{
  "data": null,
  "meta": null,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Demasiadas solicitudes. Intenta más tarde.",
    "details": {
      "retryAfter": 45
    }
  }
}
```

Header HTTP: `Retry-After: 45`.

---

## 10. Localización

### 10.1 Idioma de respuestas

El backend responde en el idioma del header `Accept-Language` del cliente.

**Soportados al inicio:** `es-CO` (default), `en-US`.

### 10.2 Qué se traduce

- Mensajes de error (`error.message`).
- Strings de descripción visibles al usuario.

### 10.3 Qué NO se traduce

- Códigos de error (`error.code`) — son identificadores estables.
- Nombres de campos en JSON.
- Identificadores, UUIDs, timestamps.

---

## 11. Versionado y compatibilidad

### 11.1 URL versionada

Toda URL incluye `/api/v{n}/...`. Versión actual: `v1`.

### 11.2 Política de cambios

**Compatibles (no requieren versión nueva):**
- Agregar endpoints nuevos.
- Agregar campos opcionales en responses.
- Agregar valores nuevos en enums (cliente debe ser tolerante).

**No compatibles (requieren versión nueva):**
- Remover campos de respuestas.
- Cambiar tipo de datos de un campo.
- Cambiar significado semántico de un campo.
- Renombrar campos.

### 11.3 Deprecación

Cambios no compatibles se anuncian con:

1. Header `Deprecation` en respuestas de endpoints afectados (HTTP RFC 9745).
2. Email a developers (cuando sea API pública).
3. Período mínimo de gracia: **3 meses** entre anuncio y remoción.

---

## 12. Mocking durante desarrollo

> Esta sección define cómo trabajamos contra este contrato sin backend real.

### 12.1 Estrategia: MSW (Mock Service Worker)

`MSW` intercepta las llamadas HTTP del cliente y devuelve respuestas mockeadas que cumplen este contrato.

- Configurado en `src/mocks/`.
- Activo solo en desarrollo (`__DEV__`).
- Las respuestas mock son tipadas con los mismos tipos del cliente API real.

### 12.2 Qué mockear primero

Orden de prioridad para construir la app sin backend:

1. Auth (login, register, refresh, social-login).
2. Usuario (`/users/me`).
3. Estaciones (`/stations`, `/stations/{id}`).
4. Alquileres (`/rentals/*`).
5. Métodos de pago (`/payment-methods/*`).
6. Pagos (`/payments/*`).

### 12.3 Mock server independiente (opcional)

Para QA manual o demos sin levantar la app:

- `prism mock openapi.yaml` levanta un servidor HTTP en localhost que responde según el contrato.
- Permite probar con Postman, curl, etc.

### 12.4 Datos de prueba

- Mocks usan datos realistas (nombres de estaciones colombianas, montos en COP, etc.).
- Ningún dato real de personas en mocks.
- Helpers en `src/mocks/factories/` para generar entidades consistentes.

---

## 13. Tipos compartidos

### 13.1 Una sola definición

Los tipos TypeScript del API se definen **una sola vez** y se usan en:

- Cliente API (`src/api/`).
- Mocks (`src/mocks/`).
- Validadores Zod (`src/validators/`).
- Componentes (a través de TanStack Query).

### 13.2 Estrategia

- Schemas Zod son la fuente de verdad: `const UserSchema = z.object({ ... })`.
- Tipos TS se infieren: `type User = z.infer<typeof UserSchema>`.
- Cuando OpenAPI esté disponible, se autogeneran con `openapi-typescript`.

---

## 14. Seguridad — referencias

Esta sección complementa `SECURITY.md`. Reglas que afectan al contrato:

- **Toda request HTTPS.** HTTP plano rechazado.
- **Tokens** en header `Authorization: Bearer`, nunca en URL ni query.
- **PCI:** datos de tarjeta NUNCA atraviesan este API. Solo tokens de pasarela.
- **PII:** los logs del backend deben aplicar scrubbing igual que el cliente.
- **Rate limiting** activo en producción para todos los endpoints.

---

## 15. Reglas para Claude y para el equipo

Cuando agregues o modifiques endpoints:

1. **Lee este documento antes de proponer cambios.** Si un cambio rompe el contrato, primero se actualiza el documento.
2. **Respeta el envelope.** Toda respuesta tiene `data`, `meta`, `error`.
3. **camelCase en JSON.** Sin excepciones.
4. **Valida inputs y outputs con Zod.** Cualquier respuesta que no pase Zod = bug del backend o del contrato.
5. **Errores tienen `code`.** Nunca solo `message`. El `code` es estable; el `message` es para humanos y se localiza.
6. **Idempotencia obligatoria** en `POST` que creen recursos o cobren.
7. **Si propones un endpoint nuevo, documenta:** ruta, método, request, response, errores posibles, autenticación requerida.

---

## 16. Roadmap

- [ ] Completar `openapi.yaml` con todos los endpoints en formato máquina.
- [ ] Configurar generación automática de tipos TS desde OpenAPI.
- [ ] Configurar MSW con mocks iniciales.
- [ ] Configurar Prism para mock server independiente.
- [ ] Cuando se elija pasarela: documentar contrato de webhooks específicos.
- [ ] Cuando exista backend: pruebas de contrato (contract tests) entre cliente y servidor.

---

## 17. Glosario

- **API-first**: enfoque donde el contrato del API se define antes del código.
- **Envelope**: estructura uniforme `{ data, meta, error }` que envuelve toda respuesta.
- **Idempotency key**: identificador único de operación que permite reintentos sin efectos duplicados.
- **MSW (Mock Service Worker)**: librería que intercepta requests HTTP a nivel de red.
- **OpenAPI / Swagger**: estándar para describir APIs REST en formato máquina (YAML/JSON).
- **Sparse fieldsets**: técnica que permite al cliente pedir solo ciertos campos.
- **Prism**: herramienta CLI que levanta un mock server desde un archivo OpenAPI.

---

## 18. Política de timeouts y reintentos

### 18.1. Timeouts

Toda llamada HTTP del cliente tiene un timeout configurable. Defaults:

| Operación | Timeout |
|-----------|---------|
| GET (queries) | 15s |
| POST/PUT/PATCH/DELETE (mutations) | 15s |
| POST a pasarela de pagos | 30s |
| Upload de archivos (futuro) | 60s |

El timeout aplica a la conexión TCP + recepción completa de la respuesta. Si se excede, el cliente lanza un `ApiError` con `code: 'TIMEOUT'` y `isNetworkError: true`.

### 18.2. Política de reintentos

**Queries (lecturas):**
- Hasta **2 reintentos** automáticos.
- Backoff exponencial: 1s → 2s → 4s (máximo 10s).
- Solo se reintentan: errores 5xx, errores de red (timeout, sin conexión), HTTP 408 (Request Timeout) y HTTP 429 (Rate Limited — respetar `details.retryAfter` si existe).
- NO se reintentan errores 4xx normales (400-499 excepto 408 y 429).

**Mutations (escrituras):**
- Por default, **0 reintentos automáticos**.
- Razón: aunque tengamos `Idempotency-Key`, el riesgo de doble efecto es alto si el reintento se ejecuta sin contexto (ej: mostrar error al usuario y reintentar al mismo tiempo).
- El componente que dispara la mutation puede reintentarla manualmente reusando la misma `Idempotency-Key` (ver sec 5.4).

**Errores que NUNCA se reintentan automáticamente:**
- HTTP 401 (`TOKEN_EXPIRED` se maneja con refresh, no es reintento de la request original).
- HTTP 403, 404, 422 (errores de negocio).
- Cualquier error con `code: 'VALIDATION_ERROR'`.

### 18.3. Implementación

Los reintentos se configuran en TanStack Query (`QueryClient`) con la función `retry`. El cliente Axios NO implementa reintentos propios — TanStack Query es la única capa que decide reintentar. Esto garantiza:

- Una sola política unificada.
- Cancelación correcta cuando el componente que dispara la query se desmonta.
- Métricas precisas de retries en observabilidad.

---

## 19. Shape estandarizado de errores en el cliente (`ApiError`)

Toda excepción que el cliente API lanza es una instancia de `ApiError`. Esto unifica el manejo de errores en componentes, hooks y mutations.

### 19.1. Clase

```typescript
class ApiError extends Error {
  readonly code: string;            // Estable: 'VALIDATION_ERROR', 'TOKEN_EXPIRED', etc.
  readonly httpStatus: number;      // 0 si fue error de red sin response
  readonly details?: unknown;       // payload del error.details del envelope (opcional)
  readonly requestId?: string;      // del envelope para soporte
  readonly isNetworkError: boolean; // true si timeout, sin conexión, DNS error, etc.

  constructor(params: {
    code: string;
    message: string;
    httpStatus: number;
    details?: unknown;
    requestId?: string;
    isNetworkError?: boolean;
  });
}
```

### 19.2. Mapeo de respuestas a `ApiError`

| Situación | code | httpStatus | isNetworkError |
|-----------|------|------------|----------------|
| Backend respondió error con envelope válido | `error.code` del envelope | HTTP real | `false` |
| Backend respondió pero sin envelope válido | `'INVALID_RESPONSE'` | HTTP real | `false` |
| Timeout | `'TIMEOUT'` | `0` | `true` |
| Sin conexión / DNS error | `'NETWORK_ERROR'` | `0` | `true` |
| Cancelación (AbortController) | `'CANCELLED'` | `0` | `false` |

### 19.3. Uso en componentes

```typescript
try {
  await mutation.mutateAsync(input);
} catch (error) {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      showToast(t('common.errors.network'));
      return;
    }
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
        setFormError(t('auth.errors.invalidCredentials'));
        return;
      // ...
    }
  }
  // Error desconocido
  Sentry.captureException(error);
  showToast(t('common.errors.unexpected'));
}
```

### 19.4. Logging

`ApiError` se serializa a Sentry con todos los campos. El `requestId` permite correlacionar el error en backend y cliente. El `details` se incluye **solo si no contiene PII** (el cliente debe scrub antes de enviar — ver `SECURITY.md` sec 6).

---

**Versión:** 1.0
**Última actualización:** Por ajustar al primer commit.
**Owner:** Equipo MOLTECH — Backend + Frontend.
**Revisión obligatoria cada:** Cambio mayor del API o trimestralmente.
