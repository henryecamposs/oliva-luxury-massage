-- Fecha y hora: 2026-12-19 23:20:00-04:00
-- Migración: Datos editables del negocio, secuencias de facturación/cotización,
-- PIN de eliminación (13207) y campos de traducción al inglés en services y blog_posts.

-- =============================================================================
-- 1. Tabla: business_settings (Datos del Negocio editables desde /admin/ajustes)
-- =============================================================================
create table if not exists public.business_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'Oliva Luxury Massage',
  tagline text not null default 'Relax • Renew • Revive',
  schedule_label text not null default 'ABIERTO DIARIAMENTE',
  schedule_hours text not null default '9:00 AM - 8:30 PM',
  appointment_only_label text not null default 'SOLO CON CITA',
  appointment_only_sub text not null default 'Por favor agenda tu cita',
  payment_methods_label text not null default 'EFECTIVO • ZELLE',
  phone_primary text not null default '704-309-5428',
  phone_primary_raw text not null default '17043095428',
  phone_secondary text not null default '984-833-7782',
  phone_secondary_raw text not null default '19848337782',
  whatsapp_number text not null default '17043095428',
  email text not null default 'Mairenaana13@gmail.com',
  address text not null default '',
  tiktok_handle text not null default '@olivalux',
  tiktok_url text not null default 'https://www.tiktok.com/@olivalux',
  instagram_handle text not null default 'oliva_luxury_masaje',
  instagram_url text not null default 'https://www.instagram.com/oliva_luxury_masaje',
  facebook_name text not null default 'Karolina Mairena',
  facebook_url text not null default 'https://www.facebook.com/search/top?q=Karolina%20Mairena',
  delete_pin text not null default '13207',
  updated_at timestamptz not null default now()
);

grant select on public.business_settings to anon, authenticated;
grant insert, update on public.business_settings to authenticated;

alter table public.business_settings enable row level security;

drop policy if exists "business_settings_public_read" on public.business_settings;
drop policy if exists "business_settings_admin_all" on public.business_settings;
create policy "business_settings_public_read" on public.business_settings
  for select using (true);
create policy "business_settings_admin_all" on public.business_settings
  for all using (public.is_oliva_admin()) with check (public.is_oliva_admin());

insert into public.business_settings (id)
select 1
where not exists (select 1 from public.business_settings where id = 1);

-- =============================================================================
-- 2. Secuencias de números de documento (FAC-0001 / COT-0001)
-- =============================================================================
create sequence if not exists public.invoice_doc_seq start 1 increment 1;
create sequence if not exists public.quote_doc_seq start 1 increment 1;

create or replace function public.next_doc_number(p_doc_type text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq bigint;
  v_prefix text;
begin
  if p_doc_type = 'invoice' then
    v_seq := nextval('public.invoice_doc_seq');
    v_prefix := 'FAC';
  else
    v_seq := nextval('public.quote_doc_seq');
    v_prefix := 'COT';
  end if;
  return v_prefix || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

grant execute on function public.next_doc_number(text) to authenticated;

-- Asegurar columnas opcionales en quotes_invoices
alter table public.quotes_invoices add column if not exists notes text;
alter table public.quotes_invoices add column if not exists valid_until date;

-- =============================================================================
-- 3. Columnas de traducción al inglés en services y blog_posts
-- =============================================================================
alter table public.services add column if not exists title_en text;
alter table public.services add column if not exists category_en text;
alter table public.services add column if not exists description_en text;

alter table public.blog_posts add column if not exists title_en text;
alter table public.blog_posts add column if not exists excerpt_en text;
alter table public.blog_posts add column if not exists content_md_en text;

-- Traducciones iniciales reales para los 3 servicios existentes
update public.services set
  title_en = coalesce(title_en, 'Relaxing Massage'),
  category_en = coalesce(category_en, 'Signature Massages'),
  description_en = coalesce(description_en, 'Full-body massage that relieves stress, reduces muscle tension, and improves circulation. Promotes deep physical and mental relaxation, restoring wellness and emotional balance.')
where slug = 'masaje-relajante';

update public.services set
  title_en = coalesce(title_en, 'Therapeutic Massage'),
  category_en = coalesce(category_en, 'Signature Massages'),
  description_en = coalesce(description_en, 'Treatment focused on relieving chronic pain, improving mobility, and supporting muscle recovery. Personalized techniques and tailored pressure help reduce inflammation and restore natural body movement.')
where slug = 'masaje-terapeutico';

update public.services set
  title_en = coalesce(title_en, 'Oliva Luxury Massage'),
  category_en = coalesce(category_en, 'Signature Massages'),
  description_en = coalesce(description_en, 'Our most exclusive experience combining premium essential oils, hot stones, jade stones, and scalp, hand, and foot massage for total relaxation. Leaves you renewed, balanced, and deeply rejuvenated.')
where slug = 'masaje-oliva-luxury';

-- Traducciones iniciales reales para los 3 artículos existentes del blog
update public.blog_posts set
  title_en = coalesce(title_en, 'Benefits of Massage Against Everyday Stress'),
  excerpt_en = coalesce(excerpt_en, 'Discover how a regular relaxing massage regulates cortisol, releases shoulder tension, and promotes deep restorative sleep.'),
  content_md_en = coalesce(content_md_en, E'## Why your body holds daily stress\n\nThrough long workdays, the muscles in your neck, shoulders, and lower back remain on high alert. Over time, sustained tension leads to fatigue, headaches, and trouble sleeping.\n\n## Three immediate benefits of a session at Oliva\n\n- **Calms the nervous system:** Smooth rhythmic strokes paired with aromatherapy activate the parasympathetic response, easing heart rate and anxiety.\n- **Improves circulation:** Oxygenating muscle tissue reduces heaviness and speeds up recovery.\n- **Better restorative sleep:** Natural serotonin and endorphin release prepares your body for uninterrupted rest.\n\n### Therapist recommendation\n\nBook your **Relaxing Massage** (60 or 90 min) at least once a month and stay hydrated with warm water or herbal tea afterward.')
where slug = 'beneficios-del-masaje-contra-el-estres-cotidiano';

update public.blog_posts set
  title_en = coalesce(title_en, 'How Hot Stones Restore Your Energy'),
  excerpt_en = coalesce(excerpt_en, 'The deep warmth of basalt volcanic stones relaxes muscle fibers in minutes and restores thermal balance throughout the body.'),
  content_md_en = coalesce(content_md_en, E'## The gentle science of volcanic warmth\n\nBasalt stones retain heat evenly and progressively. When placed and glided gently with warm essential oils along the back and key points, warmth penetrates deeper than manual pressure alone.\n\n## Who is this therapy ideal for?\n\n- Anyone with **upper or lower back stiffness**.\n- People who experience **cold hands or feet** from fatigue or slow circulation.\n- Clients seeking deep disconnection like our **Oliva Luxury Massage**.\n\n### A ritual designed for you\n\nEach session pairs regulated temperature, hot towels, and herbal compresses for lasting serenity.')
where slug = 'como-las-piedras-calientes-restauran-tu-energia';

update public.blog_posts set
  title_en = coalesce(title_en, 'Aromatherapy and Olive Oil in Your Wellness Ritual'),
  excerpt_en = coalesce(excerpt_en, 'Why we choose pure botanical formulas and warm Mediterranean notes to nourish your skin while calming your mind.'),
  content_md_en = coalesce(content_md_en, E'## The power of scent from your first breath\n\nFrom the moment you enter the sanctuary, aroma sends direct signals to the limbic system, the area of the brain linked to calm and emotional memory.\n\n## Our favorite blends\n\n- **Lavender and bergamot:** Ideal for evening sessions focused on deep rest.\n- **Eucalyptus and rosemary:** Refresh breathing and pair wonderfully with **Therapeutic Massage**.\n- **Nourishing olive essence base:** Leaves skin luminous, silky, and protected without stickiness.')
where slug = 'aromaterapia-y-aceite-de-oliva-en-tu-ritual';

notify pgrst, 'reload schema';

-- Verificación rápida
select 'business_settings' as tabla, count(*) as total from public.business_settings
union all select 'services_en', count(*) from public.services where title_en is not null
union all select 'blog_en', count(*) from public.blog_posts where title_en is not null;
