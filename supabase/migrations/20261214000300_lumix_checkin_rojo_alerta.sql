-- =====================================================================
-- LUMIX · Un check-in en rojo genera una alerta para la Dupla Psicosocial
--
-- Cuando un estudiante marca rojo en su semáforo diario, la base de datos
-- crea un ticket en tickets_alerta (prioridad Alta, folio TCK-XXXX). Así:
--   · la consola de la Dupla (web y móvil) lo recibe por Realtime y avisa;
--   · el docente jefe ve subir el conteo anónimo de alertas de su curso y
--     recibe el aviso sin nombres (resumen_mi_curso, Ley N° 21.430).
-- Se hace en la base de datos y no en la app, para que funcione con
-- cualquier versión instalada y no dependa del celular.
--
-- Para no duplicar casos: si el estudiante ya tiene una alerta por check-in
-- en rojo sin resolver, no se crea otra. El botón "Necesito hablar con
-- alguien" sigue creando siempre su propia alerta, con prioridad Crítica.
-- La nota personal del semáforo no se guarda en la base de datos.
-- =====================================================================

create or replace function public.tg_checkin_rojo_alerta()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.color = 'rojo' and not exists (
    select 1 from public.tickets_alerta t
     where t.estudiante_id = new.usuario_id
       and t.subemocion = 'Check-in en rojo'
       and t.estado <> 'resuelto'
  ) then
    insert into public.tickets_alerta (estudiante_id, motivo, subemocion, nivel_semaforo, prioridad)
    values (
      new.usuario_id,
      left('Semáforo en rojo: ' || coalesce(nullif(trim(new.sub_emocion), ''), 'sin detalle'), 500),
      'Check-in en rojo',
      'rojo',
      'Alta'
    );
  end if;
  return new;
end $$;

revoke execute on function public.tg_checkin_rojo_alerta() from public, anon, authenticated;

drop trigger if exists checkin_rojo_alerta on public.checkins_emocionales;
create trigger checkin_rojo_alerta
  after insert on public.checkins_emocionales
  for each row execute function public.tg_checkin_rojo_alerta();
