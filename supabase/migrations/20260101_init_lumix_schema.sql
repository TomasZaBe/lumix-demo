-- ====================================================================
-- PLATAFORMA LUMIX CONVIVENCIA ESCOLAR - COLEGIO FÉNIX (VALPARAÍSO)
-- MIGRACIÓN INICIAL: Tablas y Políticas de Row Level Security (RLS)
-- Cumplimiento estricto: Ley N° 19.628 (Datos Personales) y Ley N° 21.430
-- ====================================================================

-- 1. Padrón Escolar (Registro oficial por RUT sin solicitar emails a menores de edad)
CREATE TABLE IF NOT EXISTS padron_escolar (
  rut VARCHAR(12) PRIMARY KEY,
  nombre_completo VARCHAR(150) NOT NULL,
  curso VARCHAR(30) NOT NULL,
  apoderado_nombre VARCHAR(150) NOT NULL,
  apoderado_contacto VARCHAR(30) NOT NULL,
  habilitado BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Perfiles y Estado de la Mascota Virtual Lumix
CREATE TABLE IF NOT EXISTS perfiles_lumix (
  estudiante_rut VARCHAR(12) PRIMARY KEY REFERENCES padron_escolar(rut) ON DELETE CASCADE,
  energia INT DEFAULT 80 CHECK (energia BETWEEN 0 AND 100),
  animo INT DEFAULT 80 CHECK (animo BETWEEN 0 AND 100),
  nivel INT DEFAULT 1,
  xp INT DEFAULT 0,
  xp_max INT DEFAULT 100,
  monedas_virtuales INT DEFAULT 50,
  accesorio_equipado VARCHAR(50) DEFAULT 'bufanda_fenix',
  racha_dias INT DEFAULT 1,
  ultimo_checkin TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Registros del Semáforo Emocional Diario (< 45s SLA)
CREATE TABLE IF NOT EXISTS semaforo_registros (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  estudiante_rut VARCHAR(12) NOT NULL REFERENCES padron_escolar(rut),
  curso VARCHAR(30) NOT NULL,
  nivel_semaforo VARCHAR(10) NOT NULL CHECK (nivel_semaforo IN ('verde', 'amarillo', 'rojo')),
  subemocion VARCHAR(100) NOT NULL,
  nota_privada TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tickets de Alerta Socioemocional ("Necesito hablar con alguien" SLA < 2s)
CREATE TABLE IF NOT EXISTS tickets_alerta (
  id VARCHAR(20) PRIMARY KEY, -- Ej: TCK-2026-081
  estudiante_rut VARCHAR(12) NOT NULL REFERENCES padron_escolar(rut),
  curso VARCHAR(30) NOT NULL,
  motivo TEXT NOT NULL,
  estado VARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'En Atención', 'Resuelto')),
  prioridad VARCHAR(15) DEFAULT 'Crítica' CHECK (prioridad IN ('Media', 'Alta', 'Crítica')),
  atendido_por VARCHAR(100),
  notas_dupla TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Comunicados Unidireccionales Institucionales
CREATE TABLE IF NOT EXISTS comunicados_institucionales (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  emisor_cargo VARCHAR(100) NOT NULL, -- 'Dirección', 'Dupla Psicosocial', 'Profesor Jefe'
  curso_destino VARCHAR(30) DEFAULT 'TODOS',
  titulo VARCHAR(200) NOT NULL,
  cuerpo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- POLÍTICAS DE ROW LEVEL SECURITY (RLS) - PRIVACIDAD ASIMÉTRICA
-- ====================================================================
ALTER TABLE semaforo_registros ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets_alerta ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfiles_lumix ENABLE ROW LEVEL SECURITY;

-- REGLA 1: Estudiantes sólo pueden leer y escribir su propio semáforo
CREATE POLICY IF NOT EXISTS estudiante_propio_semaforo ON semaforo_registros
  FOR ALL
  TO authenticated
  USING (estudiante_rut = auth.jwt() ->> 'rut')
  WITH CHECK (estudiante_rut = auth.jwt() ->> 'rut');

-- REGLA 2: Dupla Psicosocial accede a tickets individuales para intervención de urgencia
CREATE POLICY IF NOT EXISTS dupla_acceso_tickets ON tickets_alerta
  FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'dupla_psicosocial');

-- REGLA 3: DOCENTES Y DIRECTIVOS TIENEN PROHIBIDO LEER REGISTROS INDIVIDUALES (Ley 19.628 / 21.430)
-- Sólo tienen acceso a la vista agregada y anónima siguiente:
CREATE OR REPLACE VIEW vista_clima_escolar_anonima AS
SELECT 
  curso,
  DATE_TRUNC('day', created_at) AS fecha,
  COUNT(*) AS total_respuestas,
  ROUND(COUNT(*) FILTER (WHERE nivel_semaforo = 'verde')::DECIMAL / COUNT(*) * 100, 1) AS pct_verde,
  ROUND(COUNT(*) FILTER (WHERE nivel_semaforo = 'amarillo')::DECIMAL / COUNT(*) * 100, 1) AS pct_amarillo,
  ROUND(COUNT(*) FILTER (WHERE nivel_semaforo = 'rojo')::DECIMAL / COUNT(*) * 100, 1) AS pct_rojo
FROM semaforo_registros
GROUP BY curso, DATE_TRUNC('day', created_at);
