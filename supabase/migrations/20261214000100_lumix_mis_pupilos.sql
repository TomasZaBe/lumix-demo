-- =====================================================================
-- LUMIX · Datos del pupilo para el apoderado (sin listas fijas en la app)
--
-- El apoderado no puede leer el perfil de su pupilo por RLS (privacidad del
-- estudiante). Esta función entrega SOLO rut, nombre y curso de los pupilos
-- del apoderado conectado, para que la app los muestre sin tenerlos escritos
-- en el código: basta con agregar al apoderado en el padrón escolar.
--
-- Se buscan por dos caminos, así no importa en qué orden se crearon las cuentas:
--   1. El padrón escolar (rut_pupilo del apoderado), aunque el estudiante
--      todavía no haya creado su cuenta.
--   2. La tabla apoderados_estudiantes (vínculos creados al registrar la cuenta).
-- =====================================================================

create or replace function public.mis_pupilos()
returns table (rut text, nombre text, curso text)
language sql stable security definer set search_path = public as $$
  select distinct on (x.rut) x.rut, x.nombre, x.curso
  from (
    select e.rut, e.nombre, e.curso, 1 as prioridad
      from public.perfiles yo
      join public.padron_escolar a on a.rut = yo.rut
      join public.padron_escolar e on e.rut = a.rut_pupilo
     where yo.id = auth.uid() and yo.rol = 'apoderado'
    union all
    select p.rut, p.nombre, p.curso, 2 as prioridad
      from public.apoderados_estudiantes ae
      join public.perfiles p on p.id = ae.estudiante_id
     where ae.apoderado_id = auth.uid()
  ) x
  order by x.rut, x.prioridad
$$;

revoke execute on function public.mis_pupilos() from public, anon;
grant execute on function public.mis_pupilos() to authenticated;

-- Los comunicados por curso para el apoderado usan la misma fuente
create or replace function public.cursos_de_mis_pupilos()
returns setof text
language sql stable security definer set search_path = public as $$
  select curso from public.mis_pupilos() where curso is not null
$$;
