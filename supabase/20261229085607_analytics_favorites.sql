-- Fecha y hora: 2026-12-29 08:56:07-04:00
-- Tablas para Analítica Web (page_visits) y Favoritos (site_favorites)

create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  path text not null,
  referrer text,
  device_type text not null default 'desktop',
  language text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_page_visits_created_at
  on public.page_visits (created_at desc);

create table if not exists public.site_favorites (
  id uuid primary key default gen_random_uuid(),
  visitor_id text unique not null,
  is_favorite boolean not null default true,
  device_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant insert on public.page_visits to anon, authenticated;
grant select, delete on public.page_visits to authenticated;

grant insert, update on public.site_favorites to anon, authenticated;
grant select, delete on public.site_favorites to authenticated;

alter table public.page_visits enable row level security;
alter table public.site_favorites enable row level security;

drop policy if exists "page_visits_public_insert" on public.page_visits;
drop policy if exists "page_visits_admin_all" on public.page_visits;
create policy "page_visits_public_insert" on public.page_visits
  for insert with check (char_length(visitor_id) >= 4 and char_length(path) >= 1);
create policy "page_visits_admin_all" on public.page_visits
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

drop policy if exists "site_favorites_public_upsert" on public.site_favorites;
drop policy if exists "site_favorites_public_update" on public.site_favorites;
drop policy if exists "site_favorites_admin_all" on public.site_favorites;
create policy "site_favorites_public_upsert" on public.site_favorites
  for insert with check (char_length(visitor_id) >= 4);
create policy "site_favorites_public_update" on public.site_favorites
  for update using (true) with check (char_length(visitor_id) >= 4);
create policy "site_favorites_admin_all" on public.site_favorites
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());
