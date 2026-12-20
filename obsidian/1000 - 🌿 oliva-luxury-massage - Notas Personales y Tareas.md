---
title: 📝 Notas Personales y Tareas
project: oliva-luxury-massage
tags: [notas, roadmap, tareas, pendientes]
type: notas-personales
---

# 📝 Observaciones del Programador y Roadmap

## 📌 Notas del Programador (.brain/tasks/personal_notes.md)
Observaciones del programador y deudas técnicas.

## 📌 Roadmap y Deuda Técnica (.brain/tasks/roadmap.md)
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


---
## 🤖 Análisis de la IA: Plan de Acción Sugerido
1. **Prioridad 1**: Consolidar la sincronización en tiempo real de la billetera con Supabase Realtime.
2. **Prioridad 2**: Expandir las pruebas automatizadas QA para los endpoints de transacciones financieras.

---
## 🔗 Referencias Relacionadas
[[000 - 🌿 oliva-luxury-massage - Visión General|🌿 Visión General]]
