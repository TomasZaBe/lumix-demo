-- =====================================================================
-- LUMIX · Alertas socioemocionales en tiempo real (Supabase, AWS sa-east-1)
-- Evoluciona el esquema del Informe 1 (padron_escolar, perfiles, mascotas,
-- checkins_emocionales, tickets_alerta, comunicados, tips_preventivos):
--   1. Corrige políticas RLS recursivas (perfiles consultaba perfiles).
--   2. Solo se crean cuentas para RUT del padrón escolar.
--   3. El estudiante crea y ve sus alertas, pero no las modifica ni borra.
--   4. Completa tickets_alerta (motivo, prioridad, folio, acuse de recibo).
--   5. Agrega la bitácora confidencial notas_caso (solo Convivencia Escolar).
--   6. Activa Supabase Realtime (WebSockets) para la consola de Convivencia.
-- Privacidad asimétrica: Ley N° 19.628 y Ley N° 21.430.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Rol del usuario conectado (SECURITY DEFINER evita la recursión en RLS)
-- ---------------------------------------------------------------------
create or replace function public.rol_actual()
returns public.user_role
language sql stable security definer set search_path = public as $$
  select rol from public.perfiles where id = auth.uid()
$$;

-- ---------------------------------------------------------------------
-- 2. Alta de cuentas: solo RUT presentes en el padrón escolar
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_rut    text := new.raw_user_meta_data ->> 'rut';
  v_padron public.padron_escolar;
begin
  select * into v_padron from public.padron_escolar where rut = v_rut;
  if v_padron.rut is null then
    raise exception 'El RUT % no está en el padrón escolar', coalesce(v_rut, '(sin RUT)');
  end if;

  insert into public.perfiles (id, rut, nombre, email, rol, curso)
  values (new.id, v_padron.rut, v_padron.nombre, new.email, v_padron.tipo_usuario, v_padron.curso);

  if v_padron.tipo_usuario = 'estudiante' then
    insert into public.mascotas (usuario_id, nombre) values (new.id, 'Lumix');
  end if;

  if v_padron.tipo_usuario = 'apoderado' and v_padron.rut_pupilo is not null then
    insert into public.apoderados_estudiantes (apoderado_id, estudiante_id)
    select new.id, p.id from public.perfiles p where p.rut = v_padron.rut_pupilo
    on conflict do nothing;
  end if;

  return new;
end $$;

-- ---------------------------------------------------------------------
-- 3. Políticas RLS sin recursión
-- ---------------------------------------------------------------------
drop policy if exists "Lectura directiva/convivencia perfiles" on public.perfiles;
create policy "Lectura directiva/convivencia perfiles" on public.perfiles
  for select to authenticated
  using (public.rol_actual() in ('directivo', 'convivencia'));

drop policy if exists "Convivencia lee todos los checkins" on public.checkins_emocionales;
create policy "Convivencia lee todos los checkins" on public.checkins_emocionales
  for select to authenticated
  using (public.rol_actual() = 'convivencia');

drop policy if exists "Convivencia gestiona todos los tickets" on public.tickets_alerta;
drop policy if exists "Estudiante crea y ve su ticket" on public.tickets_alerta;

create policy "Estudiante crea su ticket" on public.tickets_alerta
  for insert to authenticated
  with check (public.rol_actual() = 'estudiante' and estudiante_id = auth.uid());

create policy "Estudiante ve sus tickets" on public.tickets_alerta
  for select to authenticated
  using (estudiante_id = auth.uid());

create policy "Convivencia lee todos los tickets" on public.tickets_alerta
  for select to authenticated
  using (public.rol_actual() = 'convivencia');

create policy "Convivencia gestiona los tickets" on public.tickets_alerta
  for update to authenticated
  using (public.rol_actual() = 'convivencia')
  with check (public.rol_actual() = 'convivencia');

-- ---------------------------------------------------------------------
-- 4. tickets_alerta: contenido de la alerta, folio y acuse de recibo
-- ---------------------------------------------------------------------
alter table public.tickets_alerta
  add column if not exists folio bigint generated always as identity,
  add column if not exists motivo text not null default 'Necesito hablar con alguien',
  add column if not exists subemocion text,
  add column if not exists nivel_semaforo public.traffic_light_color not null default 'rojo',
  add column if not exists prioridad text not null default 'Crítica',
  add column if not exists recibido_en timestamptz;

do $$ begin
  alter table public.tickets_alerta
    add constraint tickets_motivo_largo check (char_length(motivo) between 1 and 500);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.tickets_alerta
    add constraint tickets_prioridad_valida check (prioridad in ('Media', 'Alta', 'Crítica'));
exception when duplicate_object then null; end $$;

create index if not exists tickets_alerta_creado_en_idx on public.tickets_alerta (creado_en desc);

-- Al emitir: el ticket queda a nombre de quien está conectado y en estado pendiente.
create or replace function public.tg_ticket_emitir()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    new.estudiante_id := auth.uid();
  end if;
  new.estado         := 'pendiente';
  new.atendido_por   := null;
  new.observaciones  := null;
  new.recibido_en    := null;
  new.creado_en      := now();
  new.actualizado_en := now();
  return new;
end $$;

drop trigger if exists ticket_emitir on public.tickets_alerta;
create trigger ticket_emitir
  before insert on public.tickets_alerta
  for each row execute function public.tg_ticket_emitir();

-- Ciclo de vida: pendiente → en_atencion → resuelto, sin saltos ni reaperturas.
-- Resolver exige observaciones de cierre (HU-04). La alerta emitida no se altera.
create or replace function public.tg_ticket_transicion()
returns trigger
language plpgsql set search_path = public as $$
begin
  new.estudiante_id  := old.estudiante_id;
  new.motivo         := old.motivo;
  new.subemocion     := old.subemocion;
  new.nivel_semaforo := old.nivel_semaforo;
  new.creado_en      := old.creado_en;
  new.recibido_en    := coalesce(old.recibido_en, new.recibido_en);

  if new.estado is distinct from old.estado then
    if old.estado = 'resuelto' then
      raise exception 'Un caso resuelto no se puede reabrir';
    end if;
    if old.estado = 'pendiente' and new.estado = 'resuelto' then
      raise exception 'El caso debe pasar a "en atención" antes de resolverse';
    end if;
    if new.estado = 'resuelto' and coalesce(trim(new.observaciones), '') = '' then
      raise exception 'Para resolver el caso ingresa las observaciones de cierre';
    end if;
  end if;

  new.actualizado_en := now();
  return new;
end $$;

drop trigger if exists ticket_transicion on public.tickets_alerta;
create trigger ticket_transicion
  before update on public.tickets_alerta
  for each row execute function public.tg_ticket_transicion();

-- Acuse de recibo (ACK) de la consola: primera recepción de la alerta.
create or replace function public.marcar_recibido(p_ticket uuid)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.rol_actual() is distinct from 'convivencia' then
    raise exception 'Solo Convivencia Escolar puede acusar recibo';
  end if;
  update public.tickets_alerta
     set recibido_en = now()
   where id = p_ticket and recibido_en is null;
end $$;

revoke execute on function public.marcar_recibido(uuid) from public, anon;
grant execute on function public.marcar_recibido(uuid) to authenticated;

-- Latencia de entrega de alertas (KPI-01): emisión en la app → recepción en la consola.
create or replace view public.metricas_latencia
with (security_invoker = true) as
select
  count(*)                                                               as alertas_recibidas,
  round(avg(extract(epoch from (recibido_en - creado_en)))::numeric, 3)  as latencia_promedio_s,
  round(max(extract(epoch from (recibido_en - creado_en)))::numeric, 3)  as latencia_maxima_s
from public.tickets_alerta
where recibido_en is not null;

-- ---------------------------------------------------------------------
-- 5. Bitácora confidencial del caso (solo Convivencia Escolar)
-- ---------------------------------------------------------------------
create table if not exists public.notas_caso (
  id         uuid primary key default gen_random_uuid(),
  ticket_id  uuid not null references public.tickets_alerta (id) on delete cascade,
  autor_id   uuid references public.perfiles (id) on delete set null default auth.uid(),
  nota       text not null check (char_length(nota) between 1 and 2000),
  creado_en  timestamptz not null default now()
);

create index if not exists notas_caso_ticket_idx on public.notas_caso (ticket_id);

alter table public.notas_caso enable row level security;

drop policy if exists "Convivencia lee la bitacora" on public.notas_caso;
create policy "Convivencia lee la bitacora" on public.notas_caso
  for select to authenticated
  using (public.rol_actual() = 'convivencia');

drop policy if exists "Convivencia escribe la bitacora" on public.notas_caso;
create policy "Convivencia escribe la bitacora" on public.notas_caso
  for insert to authenticated
  with check (public.rol_actual() = 'convivencia' and autor_id = auth.uid());

-- Sin acceso anónimo a los datos del colegio.
revoke all on public.padron_escolar, public.perfiles, public.tickets_alerta, public.notas_caso,
              public.checkins_emocionales, public.mascotas, public.apoderados_estudiantes
  from anon;
revoke all on public.metricas_latencia from anon;

-- ---------------------------------------------------------------------
-- 6. Tiempo real: la consola de Convivencia recibe las alertas por WebSocket.
--    Realtime respeta las políticas RLS: solo Convivencia recibe los eventos.
-- ---------------------------------------------------------------------
do $$ begin
  alter publication supabase_realtime add table public.tickets_alerta;
exception when duplicate_object then null; end $$;
