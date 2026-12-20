-- Fecha y hora: 2026-12-19 22:57:00-04:00
-- Actualiza contraseñas distintas para Mairenaana13@gmail.com y claragil@gmail.com

update auth.users
set
  encrypted_password = crypt('OlivaAna#2026', gen_salt('bf')),
  updated_at = now()
where lower(email) = 'mairenaana13@gmail.com';

update auth.users
set
  encrypted_password = crypt('ClaraSpa$2026', gen_salt('bf')),
  updated_at = now()
where lower(email) = 'claragil@gmail.com';

select email, updated_at
from auth.users
where lower(email) in ('mairenaana13@gmail.com', 'claragil@gmail.com')
order by email;
