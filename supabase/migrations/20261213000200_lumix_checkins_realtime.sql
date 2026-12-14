-- =====================================================================
-- LUMIX · Check-ins emocionales visibles en vivo para Convivencia Escolar
-- La consola recibe los check-ins nuevos por Supabase Realtime.
-- Realtime respeta RLS: solo el rol convivencia recibe los eventos
-- (política "Convivencia lee todos los checkins"); docentes y directivos no.
-- =====================================================================

create index if not exists checkins_emocionales_creado_en_idx
  on public.checkins_emocionales (creado_en desc);

do $$ begin
  alter publication supabase_realtime add table public.checkins_emocionales;
exception when duplicate_object then null; end $$;
