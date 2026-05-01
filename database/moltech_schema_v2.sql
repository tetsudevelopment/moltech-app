-- =============================================================
-- MOLTECH — Power Bank Rental System (v2)
-- Cambios sobre el esquema original:
--   1) Eliminado tipo_usuario (sin uso definido)
--   2) calificacion ahora nullable (preparado para v2)
--   3) Eliminada estacion_devolucion_id (devolución en misma estación)
--   4) Nueva tabla: pagos (trazabilidad con pasarela)
--   5) Ajustes menores: CHAR(2) -> SMALLINT en vencimientos,
--      CHECK adicional para hora_fin > hora_inicio,
--      CHECK para password_hash cuando auth_provider = 'email'
-- =============================================================


-- -------------------------------------------------------------
-- 1) USUARIOS — eliminar tipo_usuario y ajustar calificación
-- -------------------------------------------------------------

-- Eliminar el ENUM y la columna asociada
ALTER TABLE usuarios DROP COLUMN IF EXISTS tipo_usuario;
DROP TYPE IF EXISTS tipo_usuario_enum;
DROP INDEX IF EXISTS idx_usuarios_tipo;

-- Calificación nullable (preparado para v2)
ALTER TABLE usuarios
    ALTER COLUMN calificacion DROP NOT NULL,
    ALTER COLUMN calificacion DROP DEFAULT;

-- Garantizar password cuando el auth es por email
ALTER TABLE usuarios
    ADD CONSTRAINT chk_usuarios_password_email
    CHECK (
        auth_provider <> 'email' OR password_hash IS NOT NULL
    );


-- -------------------------------------------------------------
-- 2) ALQUILERES — devolución en misma estación + checks
-- -------------------------------------------------------------

ALTER TABLE alquileres DROP CONSTRAINT IF EXISTS fk_alquiler_estacion_devolucion;
ALTER TABLE alquileres DROP COLUMN IF EXISTS estacion_devolucion_id;

-- Validar que hora_fin sea posterior a hora_inicio cuando exista
ALTER TABLE alquileres
    ADD CONSTRAINT chk_alquiler_horas_validas
    CHECK (hora_fin IS NULL OR hora_fin > hora_inicio);

-- Validar que costo_final no sea negativo cuando exista
ALTER TABLE alquileres
    ADD CONSTRAINT chk_alquiler_costo_final
    CHECK (costo_final IS NULL OR costo_final >= 0);


-- -------------------------------------------------------------
-- 3) MÉTODOS DE PAGO — vencimientos como SMALLINT
-- -------------------------------------------------------------

ALTER TABLE metodos_pago DROP CONSTRAINT IF EXISTS chk_metodo_mes;

ALTER TABLE metodos_pago
    ALTER COLUMN mes_vencimiento  TYPE SMALLINT USING mes_vencimiento::SMALLINT,
    ALTER COLUMN anio_vencimiento TYPE SMALLINT USING anio_vencimiento::SMALLINT;

ALTER TABLE metodos_pago
    ADD CONSTRAINT chk_metodo_mes  CHECK (mes_vencimiento  BETWEEN 1 AND 12),
    ADD CONSTRAINT chk_metodo_anio CHECK (anio_vencimiento BETWEEN 0 AND 99);


-- =============================================================
-- 4) NUEVA TABLA: pagos
-- ---------------------------------------------------------------
-- Registra cada intento de cobro contra la pasarela.
-- No guardamos datos sensibles (PCI), solo la referencia
-- (merchant_id / transaction_id) que devuelve la pasarela.
-- Un alquiler puede tener varios pagos (reintentos, penalización
-- cobrada después, etc.).
-- =============================================================

CREATE TYPE pago_estado_enum AS ENUM (
    'pendiente',
    'aprobado',
    'rechazado',
    'reembolsado',
    'error'
);

CREATE TYPE pago_concepto_enum AS ENUM (
    'alquiler',
    'penalizacion',
    'reembolso'
);

CREATE TYPE pasarela_enum AS ENUM (
    'wompi',
    'payu',
    'mercadopago',
    'stripe',
    'otro'
);

CREATE TABLE pagos (
    id                    UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    alquiler_id           UUID                NOT NULL,
    usuario_id            UUID                NOT NULL,
    metodo_pago_id        UUID,
    concepto              pago_concepto_enum  NOT NULL DEFAULT 'alquiler',
    monto                 DECIMAL(10,2)       NOT NULL,
    moneda                VARCHAR(10)         NOT NULL DEFAULT 'COP',
    pasarela              pasarela_enum       NOT NULL,
    transaccion_id        VARCHAR(200)        NOT NULL,
    merchant_id           VARCHAR(200),
    estado                pago_estado_enum    NOT NULL DEFAULT 'pendiente',
    mensaje_pasarela      TEXT,
    fecha_intento         TIMESTAMP           NOT NULL DEFAULT NOW(),
    fecha_actualizacion   TIMESTAMP           NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_pago_monto CHECK (monto >= 0),
    CONSTRAINT uq_pago_pasarela_transaccion UNIQUE (pasarela, transaccion_id),
    CONSTRAINT fk_pago_alquiler
        FOREIGN KEY (alquiler_id)    REFERENCES alquileres   (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_pago_usuario
        FOREIGN KEY (usuario_id)     REFERENCES usuarios     (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_pago_metodo
        FOREIGN KEY (metodo_pago_id) REFERENCES metodos_pago (id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

-- Índices: pagos
CREATE INDEX idx_pagos_alquiler   ON pagos (alquiler_id);
CREATE INDEX idx_pagos_usuario    ON pagos (usuario_id);
CREATE INDEX idx_pagos_estado     ON pagos (estado);
CREATE INDEX idx_pagos_fecha      ON pagos (fecha_intento DESC);
CREATE INDEX idx_pagos_pendientes ON pagos (alquiler_id, estado)
    WHERE estado IN ('pendiente', 'error');

-- Trigger: actualizar fecha_actualizacion en pagos
CREATE OR REPLACE FUNCTION fn_update_pago_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.fecha_actualizacion = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_pago_updated
    BEFORE UPDATE ON pagos
    FOR EACH ROW EXECUTE FUNCTION fn_update_pago_timestamp();
