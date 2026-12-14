-- =====================================================================
-- LUMIX · Comunicados oficiales unidireccionales (colegio → estudiantes y apoderados)
-- - Publican: docente (solo a su curso), directivo y convivencia (curso o todo el colegio)
-- - Leen: estudiantes de ese curso, apoderados del curso de su pupilo, y quien lo publicó
-- - Sin respuestas ni chat abierto (prevención de ciberacoso)
-- - Llegan en vivo a la app por Supabase Realtime (respeta RLS: cada uno recibe solo lo suyo)
-- =====================================================================

-- El estudiante no puede leer perfiles del personal (RLS): el nombre y cargo del
-- remitente se guardan en el comunicado al publicarlo.
alter table public.comunicados
  add column if not exists remitente_nombre text,
  add column if not exists remitente_cargo text;

create or replace function public.tg_comunicado_emitir()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_perfil public.perfiles;
begin
  if auth.uid() is not null then
    select * into v_perfil from public.perfiles where id = auth.uid();
    new.remitente_id     := auth.uid();
    new.remitente_nombre := v_perfil.nombre;
    new.remitente_cargo  := case v_perfil.rol
      when 'docente'     then 'Profesor(a) Jefe ' || coalesce(v_perfil.curso, '')
      when 'directivo'   then 'Equipo Directivo'
      when 'convivencia' then 'Convivencia Escolar'
      else v_perfil.rol::text
    end;
    -- El docente solo publica a su propio curso
    if v_perfil.rol = 'docente' then
      new.alcance       := 'curso';
      new.curso_destino := v_perfil.curso;
    end if;
    new.creado_en := now();
  end if;
  return new;
end $$;

drop trigger if exists comunicado_emitir on public.comunicados;
create trigger comunicado_emitir
  before insert on public.comunicados
  for each row execute function public.tg_comunicado_emitir();

drop policy if exists "Personal publica comunicados" on public.comunicados;
create policy "Personal publica comunicados" on public.comunicados
  for insert to authenticated
  with check (
    public.rol_actual() in ('docente', 'directivo', 'convivencia')
    and remitente_id = auth.uid()
    and alcance in ('general', 'curso')
    and (alcance = 'general' or curso_destino is not null)
  );

drop policy if exists "Remitente ve sus comunicados" on public.comunicados;
create policy "Remitente ve sus comunicados" on public.comunicados
  for select to authenticated
  using (remitente_id = auth.uid());

-- Cursos de los pupilos del apoderado conectado (SECURITY DEFINER: el apoderado no lee perfiles ajenos)
create or replace function public.cursos_de_mis_pupilos()
returns setof text
language sql stable security definer set search_path = public as $$
  select p.curso
    from public.apoderados_estudiantes ae
    join public.perfiles p on p.id = ae.estudiante_id
   where ae.apoderado_id = auth.uid() and p.curso is not null
$$;

drop policy if exists "Apoderado lee comunicados del curso de su pupilo" on public.comunicados;
create policy "Apoderado lee comunicados del curso de su pupilo" on public.comunicados
  for select to authenticated
  using (alcance = 'curso' and curso_destino in (select public.cursos_de_mis_pupilos()));

revoke all on public.comunicados from anon;

create index if not exists comunicados_creado_en_idx on public.comunicados (creado_en desc);

do $$ begin
  alter publication supabase_realtime add table public.comunicados;
exception when duplicate_object then null; end $$;

-- Comunicados iniciales de la demo (los mismos que mostraba la app)
insert into public.comunicados (titulo, contenido, alcance, curso_destino, remitente_nombre, remitente_cargo, creado_en)
select * from (values
  ('🌟 ¡Bienvenido a Lumix en el Colegio Fénix!',
   'Tu mascota Lumix te acompañará cada día. Recuerda responder tu semáforo de ánimo cada mañana en menos de 45 segundos. Si algún día sientes angustia, pulsa el botón rojo de alerta.',
   'general'::public.announcement_scope, null::text, 'Equipo de Convivencia Escolar', 'Convivencia Escolar', now() - interval '3 hours'),
  ('📅 Jornada de Reflexión y Pausa Activa',
   'Estimado curso: este jueves realizaremos un taller de técnicas de estudio y manejo de estrés con Lumix durante la hora de orientación. ¡Buen inicio de semana a todos!',
   'curso'::public.announcement_scope, '1° Medio A', 'Prof. Lorena Castro', 'Profesor(a) Jefe 1° Medio A', now() - interval '1 day'),
  ('📢 Protocolo de Cuidado y Canales Oficiales',
   'Recordamos que esta plataforma es unidireccional para resguardar la privacidad de nuestros 600 estudiantes conforme a la Ley N° 19.628 y N° 21.430. Líneas directas en el menú de ayuda.',
   'general'::public.announcement_scope, null::text, 'Dirección Colegio Fénix', 'Equipo Directivo', now() - interval '3 days')
) as v(titulo, contenido, alcance, curso_destino, remitente_nombre, remitente_cargo, creado_en)
where not exists (select 1 from public.comunicados);
