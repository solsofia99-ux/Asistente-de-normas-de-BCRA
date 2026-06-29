-- ARCHIVO DE MIGRACIÓN SQL PARA SUPABASE
-- Copia y pega este script en el SQL Editor de tu proyecto de Supabase (https://supabase.com)
-- Esto creará todas las tablas necesarias con la estructura exacta para tu Asistente de normas BCRA.

-- 1. Tabla de Comunicaciones
CREATE TABLE IF NOT EXISTS comunicaciones (
  id VARCHAR(50) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  fecha VARCHAR(20) NOT NULL,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  link TEXT,
  "fechaModificacion" VARCHAR(50) NOT NULL,
  origen VARCHAR(50) NOT NULL
);

-- 2. Tabla de Auditores (Lista de correos registrados)
CREATE TABLE IF NOT EXISTS auditores (
  email VARCHAR(255) PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Logs de Ejecución (Historial del Scraper)
CREATE TABLE IF NOT EXISTS logs (
  id VARCHAR(100) PRIMARY KEY,
  timestamp VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL,
  "foundCount" INTEGER NOT NULL,
  "newCount" INTEGER NOT NULL,
  "modifiedCount" INTEGER NOT NULL,
  "emailsSent" INTEGER NOT NULL,
  message TEXT
);

-- 4. Tabla de Configuración General (para SMTP y opciones)
CREATE TABLE IF NOT EXISTS configuracion (
  key VARCHAR(50) PRIMARY KEY,
  value JSONB NOT NULL
);

-- 5. Insertar la configuración SMTP por defecto (Modo Simulado / Mock activo)
INSERT INTO configuracion (key, value)
VALUES ('smtp', '{"host": "smtp.gmail.com", "port": 587, "secure": false, "user": "", "pass": "", "fromName": "Auditor BCRA Alertas", "fromEmail": "alertas.bcra@gmail.com", "useMock": true}')
ON CONFLICT (key) DO NOTHING;

-- 6. Insertar los destinatarios por defecto
INSERT INTO auditores (email)
VALUES ('auditor.demo@comunicaciones.com'), ('control.riesgos@estudio-contable.com.ar')
ON CONFLICT (email) DO NOTHING;

-- 7. Insertar el historial de logs inicial
INSERT INTO logs (id, timestamp, status, "foundCount", "newCount", "modifiedCount", "emailsSent", message)
VALUES ('log-1', '2026-06-27 10:00:00', 'SUCCESS', 14, 0, 0, 2, 'Scraping periódico completado. No se detectaron nuevas normas ni cambios.')
ON CONFLICT (id) DO NOTHING;

-- 8. Insertar las comunicaciones históricas de inicio (Semilla)
INSERT INTO comunicaciones (id, numero, fecha, titulo, descripcion, link, "fechaModificacion", origen)
VALUES 
('A-8250', 'A-8250', '2026-06-15', 'Adecuación de plazos mínimos de liquidación de divisas para exportaciones', 'Se disponen nuevas pautas para el ingreso y liquidación de cobros de exportaciones de bienes primarios en el mercado de cambios, simplificando los plazos de cumplimiento para operadores registrados.', 'https://www.bcra.gob.ar/pdfs/comytec/A8250.pdf', '2026-06-15 10:00:00', 'SYSTEM_SEED'),
('A-8210', 'A-8210', '2026-05-10', 'Simplificación del régimen de transferencias electrónicas locales y billeteras virtuales', 'Normas de interoperabilidad extendida para códigos QR de pago y límites diarios de transferencias inmediatas para personas físicas y jurídicas.', 'https://www.bcra.gob.ar/pdfs/comytec/A8210.pdf', '2026-05-10 12:30:00', 'SYSTEM_SEED'),
('A-8120', 'A-8120', '2026-02-28', 'Determinación de efectivo mínimo. Modificaciones sobre depósitos a la vista', 'Actualización de las exigencias de encajes para depósitos bancarios de cuentas especiales vinculadas al fomento productivo regional.', 'https://www.bcra.gob.ar/pdfs/comytec/A8120.pdf', '2026-02-28 17:00:00', 'SYSTEM_SEED'),
('A-8010', 'A-8010', '2025-10-15', 'Exterior y cambios. Reglas de acceso al mercado para pagos de fletes, logística y seguros internacionales', 'Adecuaciones del Mercado Libre de Cambios para agilizar los giros destinados a servicios portuarios de importación con plazos preferenciales.', 'https://www.bcra.gob.ar/pdfs/comytec/A8010.pdf', '2025-10-15 11:15:00', 'SYSTEM_SEED'),
('A-7940', 'A-7940', '2024-01-11', 'Exterior y cambios. Modificaciones al acceso para el pago de importaciones de bienes y servicios', 'Establece el cronograma escalonado de acceso al Mercado Único de Cambios para el pago de insumos médicos e industriales críticos.', 'https://www.bcra.gob.ar/pdfs/comytec/A7940.pdf', '2024-01-11 18:22:00', 'SYSTEM_SEED'),
('A-7935', 'A-7935', '2024-01-04', 'Régimen especial de ingreso de divisas para exportadores de servicios tecnológicos', 'Ampliación de los montos exceptuados de liquidación obligatoria en divisas para profesionales autónomos que exporten servicios de software y conocimiento.', 'https://www.bcra.gob.ar/pdfs/comytec/A7935.pdf', '2024-01-04 15:30:00', 'SYSTEM_SEED'),
('A-7890', 'A-7890', '2023-11-15', 'Pago de deudas financieras con el exterior. Refinanciación de vencimientos corporativos', 'Disposiciones para la reestructuración obligatoria de obligaciones negociables privadas con vencimientos en moneda extranjera superior a un millón de dólares.', 'https://www.bcra.gob.ar/pdfs/comytec/A7890.pdf', '2023-11-15 09:45:00', 'SYSTEM_SEED'),
('A-7740', 'A-7740', '2023-04-05', 'Efectivo mínimo. Tasas de interés mínimas reguladas para plazos fijos tradicionales', 'Ajuste en la compensación obligatoria que las entidades financieras deben abonar para depósitos minoristas bajo control del BCRA.', 'https://www.bcra.gob.ar/pdfs/comytec/A7740.pdf', '2023-04-05 14:00:00', 'SYSTEM_SEED'),
('A-7600', 'A-7600', '2022-09-08', 'Líneas de financiamiento subsidiadas para la inversión productiva MiPyME', 'Establece los cupos de crédito obligatorio y las tasas nominales máximas para el financiamiento de proyectos industriales y compra de maquinaria de origen nacional.', 'https://www.bcra.gob.ar/pdfs/comytec/A7600.pdf', '2022-09-08 11:20:00', 'SYSTEM_SEED'),
('A-7550', 'A-7550', '2022-07-14', 'Normas mínimas de auditoría interna y control del riesgo operativo en entidades financieras', 'Requisitos técnicos reforzados de seguridad informática para canales web y móviles de banca digital comercial.', 'https://www.bcra.gob.ar/pdfs/comytec/A7550.pdf', '2022-07-14 16:40:00', 'SYSTEM_SEED'),
('A-7400', 'A-7400', '2021-11-25', 'Cuentas de pago y marco de supervisión para Proveedores de Servicios de Pago (PSP)', 'Esquema integral de protección a usuarios de billeteras de pago virtuales, segregación de cuentas bancarias de encaje operativo.', 'https://www.bcra.gob.ar/pdfs/comytec/A7400.pdf', '2021-11-25 10:10:00', 'SYSTEM_SEED'),
('A-7200', 'A-7200', '2021-01-14', 'Ampliación de plazos para deudores comerciales afectados por restricciones operativas', 'Tratamiento preferencial transitorio para la clasificación de deudores de cartera comercial en situaciones especiales o con baja actividad demostrada.', 'https://www.bcra.gob.ar/pdfs/comytec/A7200.pdf', '2021-01-14 15:45:00', 'SYSTEM_SEED'),
('A-7000', 'A-7000', '2020-04-30', 'Régimen especial de garantía crediticia del Banco Central y fomento productivo COVID-19', 'Establecimiento del fondo de garantía y de las pautas para líneas crediticias del 24% destinadas exclusivamente a nóminas salariales de PyMEs en emergencia.', 'https://www.bcra.gob.ar/pdfs/comytec/A7000.pdf', '2020-04-30 09:30:00', 'SYSTEM_SEED'),
('A-6900', 'A-6900', '2020-02-18', 'Tasas máximas aplicables a las financiaciones revolving con tarjetas de crédito bancarias', 'Regulación técnica de topes a los intereses de financiación no saldados en resúmenes mensuales, alineándose al promedio de tasas de préstamos personales.', 'https://www.bcra.gob.ar/pdfs/comytec/A6900.pdf', '2020-02-18 13:00:00', 'SYSTEM_SEED')
ON CONFLICT (id) DO NOTHING;
