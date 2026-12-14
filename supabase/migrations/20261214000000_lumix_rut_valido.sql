-- =====================================================================
-- LUMIX · Validación de RUT (módulo 11) y corrección de los RUT de demostración
-- - rut_valido(): valida formato y dígito verificador en la base de datos
--   (la usará la carga del padrón desde CSV; el formulario de login valida lo mismo).
-- - 10 RUT ficticios de la demo tenían mal el dígito verificador: se corrige
--   solo ese dígito en el padrón, los perfiles y las cuentas de Supabase Auth.
--   Las contraseñas no cambian.
-- =====================================================================

create or replace function public.rut_valido(p_rut text)
returns boolean
language plpgsql immutable as $$
declare
  v      text := upper(regexp_replace(coalesce(p_rut, ''), '[.\s-]', '', 'g'));
  cuerpo text;
  suma   int := 0;
  mult   int := 2;
  r      int;
begin
  if v !~ '^[0-9]{7,8}[0-9K]$' then
    return false;
  end if;
  cuerpo := left(v, length(v) - 1);
  for i in reverse length(cuerpo)..1 loop
    suma := suma + substr(cuerpo, i, 1)::int * mult;
    mult := case when mult = 7 then 2 else mult + 1 end;
  end loop;
  r := 11 - (suma % 11);
  return right(v, 1) = case r when 11 then '0' when 10 then 'K' else r::text end;
end $$;

do $$
declare
  m record;
begin
  for m in
    select * from (values
      ('21.849.201-4', '21.849.201-0'),
      ('21.482.901-3', '21.482.901-0'),
      ('22.091.314-K', '22.091.314-7'),
      ('14.821.903-5', '14.821.903-6'),
      ('15.390.112-8', '15.390.112-0'),
      ('16.491.203-K', '16.491.203-5'),
      ('13.782.110-2', '13.782.110-9'),
      ('11.902.431-7', '11.902.431-5'),
      ('21.555.123-K', '21.555.123-7'),
      ('21.931.002-8', '21.931.002-1')
    ) as t(viejo, nuevo)
  loop
    update public.padron_escolar
       set rut = m.nuevo, email = public.correo_desde_rut(m.nuevo)
     where rut = m.viejo;
    update public.padron_escolar set rut_pupilo = m.nuevo where rut_pupilo = m.viejo;
    update public.perfiles
       set rut = m.nuevo, email = public.correo_desde_rut(m.nuevo)
     where rut = m.viejo;
    update auth.users
       set email = public.correo_desde_rut(m.nuevo),
           raw_user_meta_data = raw_user_meta_data || jsonb_build_object('rut', m.nuevo),
           updated_at = now()
     where email = public.correo_desde_rut(m.viejo);
    update auth.identities
       set identity_data = identity_data || jsonb_build_object('email', public.correo_desde_rut(m.nuevo)),
           updated_at = now()
     where provider = 'email' and identity_data ->> 'email' = public.correo_desde_rut(m.viejo);
  end loop;
end $$;
