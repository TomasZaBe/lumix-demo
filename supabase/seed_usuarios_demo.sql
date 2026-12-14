-- =====================================================================
-- LUMIX · Cuentas de prueba (ejecutar UNA vez en el SQL Editor de Supabase,
-- después de las migraciones de supabase/migrations).
-- Son cuentas ficticias de demostración: puedes cambiar las contraseñas.
-- El ingreso en la app es con RUT + contraseña (mínimo 6 caracteres).
-- Orden importante: primero estudiantes, después apoderados.
-- =====================================================================

-- Estudiantes (app móvil)
select public.crear_usuario_demo('21.849.201-0', 'lumix1234');    -- Lucas Tapia
select public.crear_usuario_demo('21.482.901-0', 'lumix1234');    -- Constanza Morales
select public.crear_usuario_demo('22.091.314-7', 'lumix1234');    -- Sebastián Valenzuela
select public.crear_usuario_demo('22.315.478-6', 'lumix1234');    -- Valentina Rojas
select public.crear_usuario_demo('22.140.663-K', 'lumix1234');    -- Matías Herrera

-- Apoderados (app móvil)
select public.crear_usuario_demo('14.821.903-6', 'fenix2026');    -- Marcela González (apoderada de Lucas)
select public.crear_usuario_demo('15.390.112-0', 'fenix2026');    -- Claudia Díaz (apoderada de Sebastián)

-- Personal del colegio (consola web)
select public.crear_usuario_demo('16.491.203-5', 'dupla123');     -- Convivencia Escolar (Dupla Psicosocial)
select public.crear_usuario_demo('13.782.110-9', 'docente123');   -- Profesora jefa 1° Medio A
select public.crear_usuario_demo('14.705.219-7', 'docente123');   -- Profesor jefe 1° Medio B
select public.crear_usuario_demo('12.968.437-2', 'docente123');   -- Profesora jefa 8° Básico A
select public.crear_usuario_demo('11.902.431-5', 'directivo123'); -- Directora

-- Verificación: deben aparecer 10 perfiles, 5 mascotas y 2 vínculos apoderado-pupilo
select
  (select count(*) from public.perfiles)               as perfiles,
  (select count(*) from public.mascotas)               as mascotas,
  (select count(*) from public.apoderados_estudiantes) as vinculos_apoderado;
