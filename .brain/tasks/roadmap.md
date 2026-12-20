# Roadmap — Oliva Luxury Massage

## Completado (v1.0.0)
- [x] `PRODUCT.md`, `DESIGN.md` y especificación SDD (`specs/oliva-luxury-massage.spec.md`)
- [x] Optimización WebP de todos los iconos de `icons/` y generación de iconos PWA
- [x] Esquema Supabase SQL completo con RLS y Storage (`supabase/schema.sql`)
- [x] Sitio público fiel a mockups escritorio y móvil (`HomePage`, `ServicesPage`, `BlogListPage`, `BlogDetailPage`)
- [x] Panel administrativo móvil-first (`DashboardPage`, `AgendaPage`, `ServicesAdminPage`, `BillingPage`, `BlogAdminPage`, `SettingsPage`)
- [x] SEO dinámico (`SeoHead` + JSON-LD `DaySpa`, `FAQPage`, `BlogPosting`), `robots.txt` y `sitemap.xml`
- [x] PWA Workbox + configuración Cloudflare Pages (`_redirects`, `_headers`)

## Próximos pasos sugeridos (Producción)
- [ ] Configurar proyecto real en Supabase, ejecutar `supabase/schema.sql` y cargar `.env` en Cloudflare Pages
- [ ] Reemplazar placeholder `https://olivaluxurymassage.com` por el dominio definitivo
- [ ] Reemplazar el retrato de demostración en `Quiénes Somos` y los datos semilla desde `/admin`
- [ ] Añadir notificaciones push o webhook de confirmación automática vía WhatsApp Business API si el volumen de citas crece
