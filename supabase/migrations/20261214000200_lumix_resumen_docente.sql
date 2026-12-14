-- =====================================================================
-- LUMIX · Resumen anónimo del curso para el docente (app móvil)
--
-- El docente NO lee alertas ni check-ins individuales (RLS, Ley N° 21.430).
-- Esta función le entrega solo conteos de SU curso, sin nombres, RUT ni
-- motivos, para saber que la Dupla Psicosocial está atendiendo algo en su aula.
-- Cualquier otro rol recibe cero filas.
-- =====================================================================

create or replace function public.resumen_mi_curso()
returns table (
  curso              text,
  estudiantes        int,
  checkins_rojos_7d  int,
  alertas_7d         int,
  casos_en_atencion  int
)
language sql stable security definer set search_path = public as $$
  with yo as (
    select p.curso from public.perfiles p
     where p.id = auth.uid() and p.rol = 'docente' and p.curso is not null
  ),
  est as (
    select p.id from public.perfiles p join yo on p.curso = yo.curso
     where p.rol = 'estudiante'
  )
  select
    yo.curso,
    (select count(*) from est)::int,
    (select count(*) from public.checkins_emocionales c
      where c.curso = yo.curso and c.color = 'rojo' and c.creado_en >= now() - interval '7 days')::int,
    (select count(*) from public.tickets_alerta t
      where t.estudiante_id in (select id from est) and t.creado_en >= now() - interval '7 days')::int,
    (select count(*) from public.tickets_alerta t
      where t.estudiante_id in (select id from est) and t.estado <> 'resuelto')::int
  from yo
$$;

revoke execute on function public.resumen_mi_curso() from public, anon;
grant execute on function public.resumen_mi_curso() to authenticated;
