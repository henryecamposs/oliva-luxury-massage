-- Fecha y hora: 2026-12-19 22:53:00-04:00
-- 1) Corrige campos NULL en auth.users que causan "Database error querying schema" en Supabase GoTrue
-- 2) Agrega al 3er administrador: claragil@gmail.com
-- 3) Actualiza public.is_oliva_admin() con los 3 correos autorizados

do $$
declare
  v_admin_3 uuid;
begin
  -- Reparar columnas string/boolean que GoTrue escanea sin permitir NULL en usuarios creados por SQL
  update auth.users
  set
    confirmation_token = coalesce(confirmation_token, ''),
    recovery_token = coalesce(recovery_token, ''),
    email_change_token_new = coalesce(email_change_token_new, ''),
    email_change = coalesce(email_change, ''),
    email_change_token_current = coalesce(email_change_token_current, ''),
    phone_change = coalesce(phone_change, ''),
    phone_change_token = coalesce(phone_change_token, ''),
    reauthentication_token = coalesce(reauthentication_token, ''),
    is_sso_user = coalesce(is_sso_user, false),
    is_anonymous = coalesce(is_anonymous, false)
  where lower(email) in ('mairenaana13@gmail.com', 'henryecamposs@gmail.com', 'claragil@gmail.com');

  -- Crear o promover a claragil@gmail.com
  select id into v_admin_3 from auth.users where lower(email) = 'claragil@gmail.com';
  if v_admin_3 is null then
    v_admin_3 := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, phone_change, phone_change_token, reauthentication_token,
      is_sso_user, is_anonymous
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_admin_3,
      'authenticated',
      'authenticated',
      'claragil@gmail.com',
      crypt('OlivaClara2026!', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
      '{"full_name":"Clara Gil"}'::jsonb,
      now(), now(),
      '', '', '', '', '', '', '', '',
      false, false
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(),
      v_admin_3,
      jsonb_build_object('sub', v_admin_3::text, 'email', 'claragil@gmail.com'),
      'email',
      v_admin_3::text,
      now(), now(), now()
    );
  else
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb,
        email_confirmed_at = coalesce(email_confirmed_at, now())
    where id = v_admin_3;
  end if;
end $$;

create or replace function public.is_oliva_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
      or lower(coalesce(auth.jwt() ->> 'email', '')) = any (array[
        'mairenaana13@gmail.com',
        'henryecamposs@gmail.com',
        'claragil@gmail.com'
      ])
    );
$$;

notify pgrst, 'reload schema';

select email, email_confirmed_at is not null as confirmado, raw_app_meta_data ->> 'role' as rol
from auth.users
where lower(email) in ('mairenaana13@gmail.com', 'henryecamposs@gmail.com', 'claragil@gmail.com')
order by email;
