-- Fecha y hora: 2026-12-19 15:42:00-04:00
-- Esquema completo de Supabase PostgreSQL para Oliva Luxury Massage
-- Incluye tablas, índices, triggers, buckets de Storage, políticas RLS y seed inicial.

create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. Helper de autorización administrativa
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
        'admin@olivaluxurymassage.com',
        'karolina@olivaluxurymassage.com'
      ])
    );
$$;

-- =============================================================================
-- 2. Tabla: services (Catálogo de Masajes y Tratamientos)
-- =============================================================================
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Masajes de Firma',
  description text not null,
  image_url text not null,
  icon_name text not null default 'leaf',
  durations jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_services_active_sort
  on public.services (is_active, is_featured desc, sort_order asc);

-- =============================================================================
-- 3. Tabla: appointments (Reservas y Agenda)
-- =============================================================================
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) >= 2),
  client_phone text not null check (char_length(client_phone) >= 7),
  client_email text,
  service_id uuid references public.services(id) on delete set null,
  service_title text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  price numeric(10, 2) not null check (price >= 0),
  appointment_date date not null,
  appointment_time time not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  payment_method text not null default 'pending'
    check (payment_method in ('cash', 'zelle', 'pending')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_appointments_date_time
  on public.appointments (appointment_date desc, appointment_time asc);
create index if not exists idx_appointments_status
  on public.appointments (status);

-- =============================================================================
-- 4. Tabla: quotes_invoices (Cotizaciones, Presupuestos y Facturación)
-- =============================================================================
create table if not exists public.quotes_invoices (
  id uuid primary key default gen_random_uuid(),
  doc_number text not null unique,
  doc_type text not null check (doc_type in ('quote', 'invoice')),
  appointment_id uuid references public.appointments(id) on delete set null,
  client_name text not null,
  client_phone text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0 check (subtotal >= 0),
  discount numeric(10, 2) not null default 0 check (discount >= 0),
  total numeric(10, 2) not null default 0 check (total >= 0),
  payment_method text not null check (payment_method in ('cash', 'zelle')),
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid')),
  created_at timestamptz not null default now()
);

create index if not exists idx_quotes_invoices_created
  on public.quotes_invoices (created_at desc);

-- =============================================================================
-- 5. Tabla: blog_posts (Blog de Bienestar y SEO)
-- =============================================================================
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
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

create index if not exists idx_blog_posts_published
  on public.blog_posts (is_published, published_at desc);

-- =============================================================================
-- 6. Tabla: testimonials (Testimonios / Reseñas)
-- =============================================================================
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) >= 2),
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) >= 8),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_testimonials_approved
  on public.testimonials (is_approved, created_at desc);

-- =============================================================================
-- 7. Tabla: faqs (Preguntas Frecuentes)
-- =============================================================================
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

-- =============================================================================
-- 8. Tabla: subscribers (Suscriptores a Novedades y Promociones)
-- =============================================================================
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 9. Row Level Security (RLS)
-- =============================================================================
alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.quotes_invoices enable row level security;
alter table public.blog_posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.subscribers enable row level security;

-- services
create policy "services_public_read" on public.services
  for select using (is_active = true);
create policy "services_admin_all" on public.services
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- blog_posts
create policy "blog_public_read" on public.blog_posts
  for select using (is_published = true);
create policy "blog_admin_all" on public.blog_posts
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- testimonials
create policy "testimonials_public_read" on public.testimonials
  for select using (is_approved = true);
create policy "testimonials_public_insert" on public.testimonials
  for insert with check (
    is_approved = false
    and char_length(client_name) >= 2
    and rating between 1 and 5
  );
create policy "testimonials_admin_all" on public.testimonials
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- faqs
create policy "faqs_public_read" on public.faqs
  for select using (is_active = true);
create policy "faqs_admin_all" on public.faqs
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- appointments
create policy "appointments_public_insert" on public.appointments
  for insert with check (
    status = 'pending'
    and payment_method = 'pending'
    and char_length(client_name) >= 2
    and char_length(client_phone) >= 7
  );
create policy "appointments_admin_all" on public.appointments
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- subscribers
create policy "subscribers_public_insert" on public.subscribers
  for insert with check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
create policy "subscribers_admin_all" on public.subscribers
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- quotes_invoices
create policy "billing_admin_all" on public.quotes_invoices
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

-- =============================================================================
-- 10. Storage Buckets y Políticas
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('service-images', 'service-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

create policy "oliva_storage_public_read" on storage.objects
  for select using (bucket_id in ('service-images', 'blog-images'));

create policy "oliva_storage_admin_insert" on storage.objects
  for insert with check (
    bucket_id in ('service-images', 'blog-images') and public.is_oliva_admin()
  );

create policy "oliva_storage_admin_update" on storage.objects
  for update using (
    bucket_id in ('service-images', 'blog-images') and public.is_oliva_admin()
  );

create policy "oliva_storage_admin_delete" on storage.objects
  for delete using (
    bucket_id in ('service-images', 'blog-images') and public.is_oliva_admin()
  );

-- =============================================================================
-- 11. Seed Inicial — Catálogo de Masajes de Firma, FAQs, Testimonios y Blog
-- =============================================================================
insert into public.services (slug, title, category, description, image_url, icon_name, durations, is_featured, is_active, sort_order)
values
  (
    'masaje-relajante',
    'Masaje Relajante',
    'Masajes de Firma',
    'Masaje de cuerpo completo que alivia el estrés, reduce la tensión muscular y mejora la circulación. Promueve una profunda relajación física y mental, restaurando el bienestar y el equilibrio emocional.',
    '/assets/images/service-relajante.webp',
    'olive-branch',
    '[{"minutes": 60, "price": 100}, {"minutes": 90, "price": 150}]'::jsonb,
    true, true, 1
  ),
  (
    'masaje-terapeutico',
    'Masaje Terapéutico',
    'Masajes de Firma',
    'Tratamiento enfocado en aliviar dolores crónicos, mejorar la movilidad y apoyar la recuperación muscular. Técnicas personalizadas y presión adecuada que ayudan a reducir la inflamación y restaurar el movimiento natural del cuerpo.',
    '/assets/images/service-terapeutico.webp',
    'aromaterapia',
    '[{"minutes": 70, "price": 120}, {"minutes": 90, "price": 160}]'::jsonb,
    true, true, 2
  ),
  (
    'masaje-oliva-luxury',
    'Masaje Oliva Luxury',
    'Masajes de Firma',
    'Nuestra experiencia más exclusiva que combina aceites esenciales premium, piedras calientes, piedras de jade y masaje de cuero cabelludo, manos y pies para una relajación total. Te deja renovado, equilibrado y profundamente rejuvenecido.',
    '/assets/images/service-oliva-luxury.webp',
    'oliva-loto',
    '[{"minutes": 60, "price": 100}, {"minutes": 80, "price": 130}]'::jsonb,
    true, true, 3
  )
on conflict (slug) do nothing;

insert into public.testimonials (client_name, rating, comment, is_approved)
values
  ('Sofía M.', 5, 'Una experiencia inolvidable. El Masaje Oliva Luxury me dejó completamente renovada.', true),
  ('Laura M.', 5, 'Desde el aroma hasta las toallas calientes, todo se siente cuidado con muchísimo cariño. Mi lugar favorito para desconectar.', true),
  ('Carlos R.', 5, 'El Masaje Terapéutico alivió una tensión de cuello que arrastraba por meses. Atención profesional y puntual.', true);

insert into public.faqs (question, answer, sort_order, is_active)
values
  ('¿Necesito agendar cita con anticipación?', 'Sí, atendemos exclusivamente solo con cita previa para garantizar un espacio tranquilo, privado y preparado especialmente para ti. Nuestro horario diario es de 9:00 AM a 8:30 PM.', 1, true),
  ('¿Qué métodos de pago aceptan?', 'Aceptamos pagos en Efectivo y Zelle al momento de confirmar o finalizar tu sesión en el spa.', 2, true),
  ('¿Qué incluye la mayoría de los tratamientos?', 'Nuestras sesiones integran aromaterapia con aceites esenciales, toallas calientes, piedras calientes, compresas herbales y atención 100% personalizada según tus zonas de tensión.', 3, true),
  ('¿Cómo confirmo o reprogramo mi cita?', 'Al enviar tu solicitud desde el sitio web se abrirá WhatsApp con los detalles listos para confirmar al instante. Para reprogramar, escríbenos con al menos 4 horas de anticipación.', 4, true),
  ('¿Qué diferencia al Masaje Terapéutico del Relajante?', 'El Masaje Relajante emplea presión suave y envolvente para calmar el sistema nervioso y reducir el estrés. El Terapéutico aplica presión focalizada en contracturas, dolores crónicos y movilidad muscular.', 5, true);

notify pgrst, 'reload schema';
