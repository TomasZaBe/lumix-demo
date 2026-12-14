-- =====================================================================
-- LUMIX · Padrón escolar de demostración (Colegio Fénix, datos ficticios)
-- y función para crear las cuentas de prueba desde el SQL Editor.
-- =====================================================================

-- Correo interno de cada cuenta: se deriva del RUT (los menores no entregan correo).
-- Ej.: 21.849.201-4 → 218492014@lumix-demo.cl
create or replace function public.correo_desde_rut(p_rut text)
returns text
language sql immutable as $$
  select lower(regexp_replace(p_rut, '[^0-9kK]', '', 'g')) || '@lumix-demo.cl'
$$;

insert into public.padron_escolar (rut, nombre, email, tipo_usuario, curso, rut_pupilo) values
  ('21.849.201-4', 'Lucas Tapia González',           public.correo_desde_rut('21.849.201-4'), 'estudiante',  '1° Medio A',  null),
  ('21.482.901-3', 'Constanza Morales Araya',        public.correo_desde_rut('21.482.901-3'), 'estudiante',  '1° Medio B',  null),
  ('22.091.314-K', 'Sebastián Valenzuela Díaz',      public.correo_desde_rut('22.091.314-K'), 'estudiante',  '8° Básico A', null),
  ('22.315.478-6', 'Valentina Rojas Fuentes',        public.correo_desde_rut('22.315.478-6'), 'estudiante',  '1° Medio A',  null),
  ('22.140.663-K', 'Matías Herrera Castillo',        public.correo_desde_rut('22.140.663-K'), 'estudiante',  '1° Medio B',  null),
  ('14.821.903-5', 'Marcela González Silva',         public.correo_desde_rut('14.821.903-5'), 'apoderado',   null,          '21.849.201-4'),
  ('15.390.112-8', 'Claudia Díaz Ruiz',              public.correo_desde_rut('15.390.112-8'), 'apoderado',   null,          '22.091.314-K'),
  ('16.491.203-K', 'Psicóloga Macarena Soto',        public.correo_desde_rut('16.491.203-K'), 'convivencia', null,          null),
  ('13.782.110-2', 'Prof. Lorena Castro',            public.correo_desde_rut('13.782.110-2'), 'docente',     '1° Medio A',  null),
  ('11.902.431-7', 'Directora Carmen Gloria Valdés', public.correo_desde_rut('11.902.431-7'), 'directivo',   null,          null)
on conflict (rut) do nothing;

-- Crea la cuenta de Supabase Auth de un RUT del padrón (o actualiza su contraseña).
-- El trigger handle_new_user crea el perfil, la mascota y el vínculo apoderado-pupilo.
-- Solo se puede ejecutar desde el SQL Editor (no está expuesta a la API).
create or replace function public.crear_usuario_demo(p_rut text, p_password text)
returns uuid
language plpgsql security definer set search_path = public, extensions, auth as $$
declare
  v_padron public.padron_escolar;
  v_email  text;
  v_id     uuid;
begin
  select * into v_padron from public.padron_escolar where rut = p_rut;
  if v_padron.rut is null then
    raise exception 'El RUT % no está en el padrón escolar', p_rut;
  end if;
  v_email := coalesce(v_padron.email, public.correo_desde_rut(p_rut));

  select id into v_id from auth.users where email = v_email;

  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
      jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
      jsonb_build_object('rut', v_padron.rut, 'nombre', v_padron.nombre),
      now(), now(), '', '', '', '', '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      gen_random_uuid(), v_id, v_id::text,
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
      'email', now(), now(), now()
    );
  else
    update auth.users
       set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
     where id = v_id;
  end if;

  return v_id;
end $$;

revoke execute on function public.crear_usuario_demo(text, text) from public, anon, authenticated;
