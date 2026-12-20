-- Fecha y hora: 2026-12-19 22:41:00-04:00
-- Script idempotente para tablas preexistentes o nuevas en Supabase PostgreSQL
-- Evita ERROR 42P10 (ON CONFLICT) usando INSERT ... WHERE NOT EXISTS y asegura columnas/índices/permisos.

create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. Creación / Promoción de los 2 Usuarios Administradores
-- =============================================================================
do $$
declare
  v_admin_1 uuid;
  v_admin_2 uuid;
begin
  select id into v_admin_1 from auth.users where lower(email) = 'mairenaana13@gmail.com';
  if v_admin_1 is null then
    v_admin_1 := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_admin_1,
      'authenticated',
      'authenticated',
      'Mairenaana13@gmail.com',
      crypt('OlivaAdmin2026!', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
      '{"full_name":"Ana Mairena"}'::jsonb,
      now(), now(), '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(),
      v_admin_1,
      jsonb_build_object('sub', v_admin_1::text, 'email', 'Mairenaana13@gmail.com'),
      'email',
      v_admin_1::text,
      now(), now(), now()
    );
  else
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb,
        email_confirmed_at = coalesce(email_confirmed_at, now())
    where id = v_admin_1;
  end if;

  select id into v_admin_2 from auth.users where lower(email) = 'henryecamposs@gmail.com';
  if v_admin_2 is null then
    v_admin_2 := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_admin_2,
      'authenticated',
      'authenticated',
      'henryecamposs@gmail.com',
      crypt('OlivaTech2026!', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
      '{"full_name":"Henry Campos"}'::jsonb,
      now(), now(), '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(),
      v_admin_2,
      jsonb_build_object('sub', v_admin_2::text, 'email', 'henryecamposs@gmail.com'),
      'email',
      v_admin_2::text,
      now(), now(), now()
    );
  else
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb,
        email_confirmed_at = coalesce(email_confirmed_at, now())
    where id = v_admin_2;
  end if;
end $$;

-- =============================================================================
-- 2. Helper de autorización administrativa
-- =============================================================================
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
        'henryecamposs@gmail.com'
      ])
    );
$$;

-- =============================================================================
-- 3. Tablas y Columnas Aseguradas (compatible con tablas preexistentes)
-- =============================================================================
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  category text not null default 'Masajes de Firma',
  description text not null,
  image_url text not null,
  icon_name text not null default 'olive-branch',
  durations jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.services add column if not exists slug text;
alter table public.services add column if not exists category text not null default 'Masajes de Firma';
alter table public.services add column if not exists icon_name text not null default 'olive-branch';
alter table public.services add column if not exists durations jsonb not null default '[]'::jsonb;
alter table public.services add column if not exists is_featured boolean not null default false;
alter table public.services add column if not exists is_active boolean not null default true;
alter table public.services add column if not exists sort_order integer not null default 0;
create index if not exists idx_services_active_sort on public.services (is_active, is_featured desc, sort_order asc);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_phone text not null,
  client_email text,
  service_id uuid references public.services(id) on delete set null,
  service_title text not null,
  duration_minutes integer not null,
  price numeric(10, 2) not null,
  appointment_date date not null,
  appointment_time time not null,
  status text not null default 'pending',
  payment_method text not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);
alter table public.appointments add column if not exists client_email text;
alter table public.appointments add column if not exists payment_method text not null default 'pending';
alter table public.appointments add column if not exists notes text;
create index if not exists idx_appointments_date_time on public.appointments (appointment_date desc, appointment_time asc);
create index if not exists idx_appointments_status on public.appointments (status);

create table if not exists public.quotes_invoices (
  id uuid primary key default gen_random_uuid(),
  doc_number text not null,
  doc_type text not null,
  appointment_id uuid references public.appointments(id) on delete set null,
  client_name text not null,
  client_phone text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  discount numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  payment_method text not null default 'cash',
  status text not null default 'draft',
  created_at timestamptz not null default now()
);
create index if not exists idx_quotes_invoices_created on public.quotes_invoices (created_at desc);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  excerpt text not null,
  content_md text not null,
  cover_image_url text,
  seo_title text,
  seo_description text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.blog_posts add column if not exists slug text;
alter table public.blog_posts add column if not exists cover_image_url text;
alter table public.blog_posts add column if not exists seo_title text;
alter table public.blog_posts add column if not exists seo_description text;
alter table public.blog_posts add column if not exists is_published boolean not null default false;
alter table public.blog_posts add column if not exists published_at timestamptz;
create index if not exists idx_blog_posts_published on public.blog_posts (is_published, published_at desc);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  rating integer not null,
  comment text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_testimonials_approved on public.testimonials (is_approved, created_at desc);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 4. Permisos (GRANT + RLS)
-- =============================================================================
grant usage on schema public to anon, authenticated;

grant select on public.services, public.blog_posts, public.testimonials, public.faqs to anon, authenticated;
grant insert on public.appointments, public.testimonials, public.subscribers to anon, authenticated;
grant all on public.services, public.appointments, public.quotes_invoices, public.blog_posts, public.testimonials, public.faqs, public.subscribers to authenticated;

alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.quotes_invoices enable row level security;
alter table public.blog_posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.subscribers enable row level security;

drop policy if exists "services_public_read" on public.services;
drop policy if exists "services_admin_all" on public.services;
create policy "services_public_read" on public.services for select using (is_active = true);
create policy "services_admin_all" on public.services for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "blog_public_read" on public.blog_posts;
drop policy if exists "blog_admin_all" on public.blog_posts;
create policy "blog_public_read" on public.blog_posts for select using (is_published = true);
create policy "blog_admin_all" on public.blog_posts for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "testimonials_public_read" on public.testimonials;
drop policy if exists "testimonials_public_insert" on public.testimonials;
drop policy if exists "testimonials_admin_all" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials for select using (is_approved = true);
create policy "testimonials_public_insert" on public.testimonials for insert with check (
  is_approved = false and char_length(client_name) >= 2 and rating between 1 and 5
);
create policy "testimonials_admin_all" on public.testimonials for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "faqs_public_read" on public.faqs;
drop policy if exists "faqs_admin_all" on public.faqs;
create policy "faqs_public_read" on public.faqs for select using (is_active = true);
create policy "faqs_admin_all" on public.faqs for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "appointments_public_insert" on public.appointments;
drop policy if exists "appointments_admin_all" on public.appointments;
create policy "appointments_public_insert" on public.appointments for insert with check (
  status = 'pending' and payment_method = 'pending' and char_length(client_name) >= 2 and char_length(client_phone) >= 8
);
create policy "appointments_admin_all" on public.appointments for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "subscribers_public_insert" on public.subscribers;
drop policy if exists "subscribers_admin_all" on public.subscribers;
create policy "subscribers_public_insert" on public.subscribers for insert with check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
create policy "subscribers_admin_all" on public.subscribers for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "billing_admin_all" on public.quotes_invoices;
create policy "billing_admin_all" on public.quotes_invoices for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- =============================================================================
-- 5. Storage Buckets (service-images y blog-images)
-- =============================================================================
insert into storage.buckets (id, name, public)
select 'service-images', 'service-images', true
where not exists (select 1 from storage.buckets where id = 'service-images');

insert into storage.buckets (id, name, public)
select 'blog-images', 'blog-images', true
where not exists (select 1 from storage.buckets where id = 'blog-images');

drop policy if exists "oliva_storage_public_read" on storage.objects;
drop policy if exists "oliva_storage_admin_insert" on storage.objects;
drop policy if exists "oliva_storage_admin_update" on storage.objects;
drop policy if exists "oliva_storage_admin_delete" on storage.objects;

create policy "oliva_storage_public_read" on storage.objects
  for select using (bucket_id in ('service-images', 'blog-images'));

create policy "oliva_storage_admin_insert" on storage.objects
  for insert with check (bucket_id in ('service-images', 'blog-images') and public.is_oliva_admin());

create policy "oliva_storage_admin_update" on storage.objects
  for update using (bucket_id in ('service-images', 'blog-images') and public.is_oliva_admin());

create policy "oliva_storage_admin_delete" on storage.objects
  for delete using (bucket_id in ('service-images', 'blog-images') and public.is_oliva_admin());

-- =============================================================================
-- 6. INSERTs Reales (sin ON CONFLICT para evitar ERROR 42P10)
-- =============================================================================

-- Servicios de Firma
insert into public.services (slug, title, category, description, image_url, icon_name, durations, is_featured, is_active, sort_order)
select
  'masaje-relajante',
  'Masaje Relajante',
  'Masajes de Firma',
  'Masaje de cuerpo completo que alivia el estrés, reduce la tensión muscular y mejora la circulación. Promueve una profunda relajación física y mental, restaurando el bienestar y el equilibrio emocional.',
  '/assets/images/service-relajante.webp',
  'olive-branch',
  '[{"minutes": 60, "price": 100}, {"minutes": 90, "price": 150}]'::jsonb,
  true, true, 1
where not exists (select 1 from public.services where slug = 'masaje-relajante' or lower(title) = 'masaje relajante');

insert into public.services (slug, title, category, description, image_url, icon_name, durations, is_featured, is_active, sort_order)
select
  'masaje-terapeutico',
  'Masaje Terapéutico',
  'Masajes de Firma',
  'Tratamiento enfocado en aliviar dolores crónicos, mejorar la movilidad y apoyar la recuperación muscular. Técnicas personalizadas y presión adecuada que ayudan a reducir la inflamación y restaurar el movimiento natural del cuerpo.',
  '/assets/images/service-terapeutico.webp',
  'aromaterapia',
  '[{"minutes": 70, "price": 120}, {"minutes": 90, "price": 160}]'::jsonb,
  true, true, 2
where not exists (select 1 from public.services where slug = 'masaje-terapeutico' or lower(title) = 'masaje terapéutico');

insert into public.services (slug, title, category, description, image_url, icon_name, durations, is_featured, is_active, sort_order)
select
  'masaje-oliva-luxury',
  'Masaje Oliva Luxury',
  'Masajes de Firma',
  'Nuestra experiencia más exclusiva que combina aceites esenciales premium, piedras calientes, piedras de jade y masaje de cuero cabelludo, manos y pies para una relajación total. Te deja renovado, equilibrado y profundamente rejuvenecido.',
  '/assets/images/service-oliva-luxury.webp',
  'oliva-loto',
  '[{"minutes": 60, "price": 100}, {"minutes": 80, "price": 130}]'::jsonb,
  true, true, 3
where not exists (select 1 from public.services where slug = 'masaje-oliva-luxury' or lower(title) = 'masaje oliva luxury');

-- Blog de Bienestar
insert into public.blog_posts (slug, title, excerpt, content_md, cover_image_url, seo_title, seo_description, is_published, published_at)
select
  'beneficios-del-masaje-contra-el-estres-cotidiano',
  'Beneficios del masaje contra el estrés cotidiano',
  'Descubre cómo una sesión semanal de masaje relajante regula el cortisol, libera la tensión acumulada en hombros y favorece un descanso profundo.',
  E'## Por qué tu cuerpo guarda el estrés del día a día\n\nCuando atravesamos jornadas largas, la musculatura del cuello, los hombros y la zona lumbar permanece en estado de alerta. Con el tiempo, esta tensión sostenida provoca fatiga, dolores de cabeza y dificultades para conciliar el sueño.\n\n## Tres beneficios inmediatos de una sesión en Oliva\n\n- **Calma del sistema nervioso:** Los movimientos suaves y rítmicos junto con la aromaterapia activan la respuesta parasimpática, ayudando a disminuir el ritmo cardíaco y la ansiedad.\n- **Mejor circulación sanguínea:** Al oxigenar los tejidos, se reduce la sensación de pesadez y se acelera la recuperación muscular.\n- **Sueño más reparador:** La liberación natural de serotonina y endorfinas prepara el cuerpo para un descanso continuo durante toda la noche.\n\n### Recomendación de nuestras terapeutas\n\nAgenda tu **Masaje Relajante** de 60 o 90 minutos al menos una vez al mes. Complementa la experiencia hidratándote bien con agua tibia o infusión herbal después de tu visita.',
  '/assets/images/blog-estres.webp',
  'Beneficios del masaje contra el estrés cotidiano | Oliva Luxury Massage',
  'Conoce cómo el masaje relajante y la aromaterapia ayudan a aliviar el estrés diario, mejorar la circulación y recuperar un descanso reparador.',
  true,
  now() - interval '9 days'
where not exists (select 1 from public.blog_posts where slug = 'beneficios-del-masaje-contra-el-estres-cotidiano');

insert into public.blog_posts (slug, title, excerpt, content_md, cover_image_url, seo_title, seo_description, is_published, published_at)
select
  'como-las-piedras-calientes-restauran-tu-energia',
  'Cómo las piedras calientes restauran tu energía',
  'El calor profundo de las piedras volcánicas de basalto relaja las fibras musculares en minutos y devuelve equilibrio térmico a todo el cuerpo.',
  E'## La ciencia suave del calor volcánico\n\nLas piedras de basalto conservan el calor de forma uniforme y progresiva. Al colocarlas y deslizarlas cuidadosamente con aceites esenciales cálidos sobre la espalda y puntos estratégicos, el calor penetra más profundamente que la presión manual por sí sola.\n\n## ¿Para quién es ideal esta terapia?\n\n- Personas con **rigidez en espalda alta o zona lumbar**.\n- Quienes sienten **manos o pies fríos** por mala circulación o fatiga.\n- Clientes que buscan una desconexión profunda como la del **Masaje Oliva Luxury**.\n\n### Un ritual pensado para ti\n\nEn cada sesión combinamos temperatura regulada, toallas calientes y compresas herbales para lograr una sensación de serenidad duradera sin molestia ni fatiga.',
  '/assets/images/blog-piedras.webp',
  'Cómo las piedras calientes restauran tu energía | Oliva Luxury Massage',
  'Descubre los beneficios de la terapia con piedras calientes de basalto para aliviar la tensión muscular profunda y renovar tu energía.',
  true,
  now() - interval '15 days'
where not exists (select 1 from public.blog_posts where slug = 'como-las-piedras-calientes-restauran-tu-energia');

insert into public.blog_posts (slug, title, excerpt, content_md, cover_image_url, seo_title, seo_description, is_published, published_at)
select
  'aromaterapia-y-aceite-de-oliva-en-tu-ritual',
  'Aromaterapia y aceite de oliva en tu ritual de bienestar',
  'Por qué elegimos fórmulas botánicas puras y notas cálidas mediterráneas para nutrir tu piel mientras relajas tu mente.',
  E'## El poder del aroma en tu primera respiración\n\nDesde el momento en que entras al santuario, el sentido del olfato envía señales directas al sistema límbico, la región cerebral asociada a la calma y la memoria emocional.\n\n## Nuestras mezclas favoritas\n\n- **Lavanda y bergamota:** Ideales para sesiones nocturnas enfocadas en el descanso.\n- **Eucalipto y romero:** Revitalizan la respiración y acompañan el **Masaje Terapéutico**.\n- **Base nutritiva con esencia de oliva:** Deja la piel luminosa, sedosa y protegida sin sensación pegajosa.',
  '/assets/images/blog-estres.webp',
  'Aromaterapia y aceite de oliva | Oliva Luxury Massage',
  'Conoce cómo combinamos aceites esenciales puros y notas botánicas mediterráneas en cada tratamiento de Oliva Luxury Massage.',
  true,
  now() - interval '21 days'
where not exists (select 1 from public.blog_posts where slug = 'aromaterapia-y-aceite-de-oliva-en-tu-ritual');

-- Preguntas Frecuentes (FAQs)
insert into public.faqs (question, answer, sort_order, is_active)
select '¿Necesito agendar cita con anticipación?', 'Sí, atendemos exclusivamente solo con cita previa para garantizar un espacio tranquilo, privado y preparado especialmente para ti. Nuestro horario diario es de 9:00 AM a 8:30 PM.', 1, true
where not exists (select 1 from public.faqs where question = '¿Necesito agendar cita con anticipación?');

insert into public.faqs (question, answer, sort_order, is_active)
select '¿Qué métodos de pago aceptan?', 'Aceptamos pagos en Efectivo y Zelle al momento de confirmar o finalizar tu sesión en el spa.', 2, true
where not exists (select 1 from public.faqs where question = '¿Qué métodos de pago aceptan?');

insert into public.faqs (question, answer, sort_order, is_active)
select '¿Qué incluye la mayoría de los tratamientos?', 'Nuestras sesiones integran aromaterapia con aceites esenciales, toallas calientes, piedras calientes, compresas herbales y atención 100% personalizada según tus zonas de tensión.', 3, true
where not exists (select 1 from public.faqs where question = '¿Qué incluye la mayoría de los tratamientos?');

insert into public.faqs (question, answer, sort_order, is_active)
select '¿Cómo confirmo o reprogramo mi cita?', 'Al enviar tu solicitud desde el sitio web se abrirá WhatsApp con los detalles listos para confirmar al instante. Para reprogramar, escríbenos con al menos 4 horas de anticipación.', 4, true
where not exists (select 1 from public.faqs where question = '¿Cómo confirmo o reprogramo mi cita?');

insert into public.faqs (question, answer, sort_order, is_active)
select '¿Qué diferencia al Masaje Terapéutico del Relajante?', 'El Masaje Relajante emplea presión suave y envolvente para calmar el sistema nervioso y reducir el estrés. El Terapéutico aplica presión focalizada en contracturas, dolores crónicos y movilidad muscular.', 5, true
where not exists (select 1 from public.faqs where question = '¿Qué diferencia al Masaje Terapéutico del Relajante?');

-- Testimonios iniciales
insert into public.testimonials (client_name, rating, comment, is_approved)
select 'Sofía M.', 5, 'Una experiencia inolvidable. El Masaje Oliva Luxury me dejó completamente renovada.', true
where not exists (select 1 from public.testimonials where client_name = 'Sofía M.');

insert into public.testimonials (client_name, rating, comment, is_approved)
select 'Laura M.', 5, 'Desde el aroma hasta las toallas calientes, todo se siente cuidado con muchísimo cariño. Mi lugar favorito para desconectar.', true
where not exists (select 1 from public.testimonials where client_name = 'Laura M.');

insert into public.testimonials (client_name, rating, comment, is_approved)
select 'Carlos R.', 5, 'El Masaje Terapéutico alivió una tensión de cuello que arrastraba por meses. Atención profesional y puntual.', true
where not exists (select 1 from public.testimonials where client_name = 'Carlos R.');

notify pgrst, 'reload schema';

-- Verificación rápida al final de la ejecución:
select 'services' as tabla, count(*) as total from public.services
union all select 'blog_posts', count(*) from public.blog_posts
union all select 'faqs', count(*) from public.faqs
union all select 'testimonials', count(*) from public.testimonials;
