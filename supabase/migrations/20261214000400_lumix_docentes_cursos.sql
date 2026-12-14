-- =====================================================================
-- LUMIX · Profesores jefe para los cursos de la demo que no tenían uno
-- (datos ficticios). Con esto cada curso tiene un docente que recibe el
-- resumen anónimo y el aviso de alertas de su curso (resumen_mi_curso).
--   · 1° Medio B  -> Prof. Rodrigo Fuentes Pino
--   · 8° Básico A -> Prof. Daniela Muñoz Reyes
-- Las cuentas de acceso se crean con supabase/seed_usuarios_demo.sql.
-- =====================================================================

insert into public.padron_escolar (rut, nombre, email, tipo_usuario, curso, rut_pupilo) values
  ('14.705.219-7', 'Prof. Rodrigo Fuentes Pino', public.correo_desde_rut('14.705.219-7'), 'docente', '1° Medio B',  null),
  ('12.968.437-2', 'Prof. Daniela Muñoz Reyes',  public.correo_desde_rut('12.968.437-2'), 'docente', '8° Básico A', null)
on conflict (rut) do nothing;
