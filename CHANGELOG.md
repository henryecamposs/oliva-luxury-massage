# Changelog — Oliva Luxury Massage

Todos los cambios notables de este proyecto se documentan aquí de forma incremental.

## [1.0.0] — 2026-12-19

### Añadido
- Especificación inicial SDD (`specs/oliva-luxury-massage.spec.md`), `PRODUCT.md` y `DESIGN.md`.
- Optimización automática a WebP de todos los activos oficiales en `icons/` (logotipo horizontal, logotipo apilado, hero banner escritorio/móvil, 15 iconos botánicos en oliva/oro + variantes claras para tarjetas oscuras e iconos PWA `192/512/maskable/apple-touch`).
- 6 fotografías editoriales locales optimizadas a WebP (`service-relajante.webp`, `service-terapeutico.webp`, `service-oliva-luxury.webp`, `quienes-somos.webp`, `blog-estres.webp`, `blog-piedras.webp`).
- Esquema completo de Supabase PostgreSQL (`supabase/schema.sql`) con tablas `services`, `appointments`, `quotes_invoices`, `blog_posts`, `testimonials`, `faqs`, `subscribers`, políticas RLS y buckets `service-images` / `blog-images`.
- Arquitectura limpia en `src/`: `config/`, `lib/` (`supabase.ts`, `utils.ts`, `imageOptimizer.ts`, `demoStore.ts`), `types/`, `services/`, `store/` (Zustand), `hooks/`, `components/` (`ui`, `seo`, `layout`, `shared`), `pages/` (`public`, `admin`) y `routes/`.
- Sitio público fiel a mockups de escritorio y móvil: Hero con onda dorada curva, Masajes de Firma, 5 Inclusiones con iconos propietarios, Quiénes Somos, Testimonios con envío de reseña moderada, Consejos para Tu Bienestar, FAQ accordion, Suscripción y Footer verde oliva con código QR real de TikTok.
- Flujo completo de reserva (`BookingModal`) con React Hook Form + Zod, persistencia en Supabase/demoStore y apertura automática de WhatsApp prellenado.
- Panel administrativo móvil-first (`/admin`): Dashboard con KPIs en tiempo real (`10` citas, `$1,240`, `185` suscriptores), Agenda con acciones de un toque, Publicar Servicios y Fotos con compresión WebP client-side, Cotizaciones y Facturación (Efectivo / Zelle) con vista PDF imprimible y envío por WhatsApp, Gestor de Blog Markdown + Reseñas y Ajustes.
- SEO dinámico (`SeoHead` + JSON-LD `DaySpa`, `FAQPage`, `BlogPosting`), `robots.txt`, `sitemap.xml` y script generador `scripts/20261219_153600_generate_sitemap.mjs`.
- PWA completa con `vite-plugin-pwa` (Workbox) y configuración de Cloudflare Pages (`public/_redirects`, `public/_headers`).

### Corregido (QA Autónomo & Inspección Visual)
- Eliminada dependencia circular de chunks en `vite.config.ts` (`vendor-react` / `vendor-ui`) unificando `commonjsHelpers`, `scheduler`, `react`, `react-dom` y `react-router-dom`.
- Corregidas variables CSS de color a tripletes RGB (`rgb(var(--bg-ivory) / <alpha-value>)`) en `src/styles/theme.css` y `tailwind.config.ts` para que todos los modificadores de opacidad (`text-ivory/85`, `border-gold-500/45`, `bg-ivory/95`) se rendericen correctamente en las barras de navegación inferiores móviles y tarjetas.
- Ajustada la onda dorada curva del hero (`HeroGoldWave`), ancho del titular H1 en escritorio (2 líneas limpias), decodificación inmediata de las 3 miniaturas circulares de masajes, espaciado de etiquetas de los 5 iconos en `390px`, padding inferior móvil del panel `/admin` y visibilidad priorizada de las citas `Laura M.`, `Carlos R.` y `Sofía G.`.
- Añadidos tipos `type` explícitos en `src/types/database.types.ts` y desestructuración de `id` en updates para cumplimiento estricto de TypeScript con `@supabase/supabase-js` v2.47+.

### QA Verificado
- `tsc --noEmit`: 0 errores.
- `oxlint src`: 0 warnings, 0 errors.
- `impeccable detect.mjs`: `[]` (0 hallazgos).
- `vite build`: compilación limpia sin advertencias ni ciclos, PWA `sw.js` + `manifest.webmanifest` generados.
