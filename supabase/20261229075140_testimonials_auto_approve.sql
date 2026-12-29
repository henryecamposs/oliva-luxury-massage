-- Fecha y hora: 2026-12-29 07:51:40-04:00
-- Permite que los testimonios públicos se creen aprobados automáticamente (is_approved = true)

drop policy if exists "testimonials_public_insert" on public.testimonials;

create policy "testimonials_public_insert" on public.testimonials for insert with check (
  is_approved = true and char_length(client_name) >= 2 and rating between 1 and 5
);
