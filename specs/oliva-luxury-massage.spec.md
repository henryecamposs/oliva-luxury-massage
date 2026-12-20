# Especificación SDD: Oliva Luxury Massage (Web App + Panel Admin PWA)

- **Fecha:** `2026-12-19 15:33:55-04:00`
- **Estado:** Aprobada por instrucción directa (`gemini-code-1797707399309.md` + mockups oficiales, ejecución desatendida solicitada).
- **Proyecto:** `oliva-luxury-massage` (Obsidian `460 - 🌿 oliva-luxury-massage`).

## 1. Reglas de Negocio

1. **Modalidad de atención:** Exclusivamente **Solo con Cita** (`9:00 AM – 8:30 PM` diariamente).
2. **Catálogo inicial de Masajes de Firma:**
   - **Masaje Relajante:** `60 min` (`$100`), `90 min` (`$150`).
   - **Masaje Terapéutico:** `70 min` (`$120`), `90 min` (`$160`).
   - **Masaje Oliva Luxury:** `60 min` (`$100`), `80 min` (`$130`).
3. **Flujo de Reserva + WhatsApp:**
   - El cliente selecciona servicio, duración, fecha, hora y completa sus datos (`client_name`, `client_phone`, `client_email` opcional, `notes` opcional).
   - Validación estricta con Zod + React Hook Form.
   - Se persiste en `appointments` (Supabase o repositorio demo local) con estado `'pending'` y `payment_method = 'pending'`.
   - Se construye automáticamente el enlace `https://wa.me/17043095428?text=...` con el resumen completo y se abre/muestra CTA directo de confirmación.
4. **Métodos de Pago:** Exclusivamente **Efectivo** (`cash`) y **Zelle** (`zelle`).
5. **Moderación de Testimonios:** Toda reseña pública se inserta con `is_approved = false` y únicamente las aprobadas aparecen en el sitio público.
6. **Subida de Imágenes desde Celular:** Compresión client-side a `WebP` (max `1200px`, calidad `0.82`) vía Canvas API antes de subir a Supabase Storage (`service-images`, `blog-images`) o guardar como DataURL optimizado en modo demo.
7. **Cotizaciones y Facturación (`/admin/finanzas`):**
   - Creación de `quote` (cotización/presupuesto) o `invoice` (factura/recibo) con múltiples ítems, subtotal, descuento y total automático (`total = max(0, subtotal - discount)`).
   - Vista imprimible/PDF estilizada (`window.print()`) y envío de resumen por WhatsApp.
8. **Modo Híbrido Resiliente:**
   - Si existen `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, usa Supabase real (PostgreSQL + Auth + Storage + RLS).
   - Si no están configuradas, usa un store persistido en `localStorage` con datos semilla idénticos al mockup y banner informativo en `/admin`.

## 2. Contratos de Datos (TypeScript / Zod)

- `ServiceDuration`: `{ minutes: number; price: number }`
- `Service`: `{ id, slug, title, category, description, image_url, icon_name, durations: ServiceDuration[], is_featured, is_active, sort_order, created_at }`
- `AppointmentStatus`: `'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'`
- `PaymentMethod`: `'cash' | 'zelle' | 'pending'`
- `Appointment`: `{ id, client_name, client_phone, client_email, service_id, service_title, duration_minutes, price, appointment_date, appointment_time, status, payment_method, notes, created_at }`
- `InvoiceItem`: `{ description: string; qty: number; unit_price: number }`
- `QuoteInvoice`: `{ id, doc_number, doc_type: 'quote' | 'invoice', appointment_id, client_name, client_phone, items: InvoiceItem[], subtotal, discount, total, payment_method: 'cash' | 'zelle', status: 'draft' | 'sent' | 'paid', created_at }`
- `BlogPost`: `{ id, slug, title, excerpt, content_md, cover_image_url, seo_title, seo_description, is_published, published_at, created_at }`
- `Testimonial`: `{ id, client_name, rating: 1..5, comment, is_approved, created_at }`
- `FaqItem`: `{ id, question, answer, sort_order, is_active }`
- `Subscriber`: `{ id, email, name, created_at }`

## 3. Rutas y Módulos

### Rutas Públicas (`PublicLayout`, SEO `index, follow`)
- `/` — `HomePage` (Hero con onda dorada, Masajes de Firma, 5 Inclusiones, Quiénes Somos, Testimonios + Consejos para tu Bienestar, FAQ accordion, Suscripción, Footer con QR TikTok)
- `/masajes` — `ServicesPage` (catálogo completo con filtros por categoría y reserva rápida)
- `/blog` — `BlogListPage` (lista de artículos publicados)
- `/blog/:slug` — `BlogDetailPage` (artículo renderizado + JSON-LD `BlogPosting`, lazy loaded)
- `*` — `NotFoundPage`

### Rutas Administrativas (`AdminLayout` + `ProtectedRoute`, `noindex, nofollow`, todas `React.lazy()`)
- `/admin/login` — `LoginPage` (Supabase Auth; acceso demo explícito solo si no hay Supabase configurado)
- `/admin` — `DashboardPage` (KPIs `Citas Hoy`, `Ingresos`, `Suscriptores`; `Agenda de Citas Hoy`; `Acciones Rápidas` en verde oliva oscuro)
- `/admin/agenda` — `AgendaPage` (gestión completa de citas, filtros por estado/fecha, confirmación/completado/cancelación y WhatsApp 1 toque)
- `/admin/servicios` — `ServicesAdminPage` (CRUD de servicios + `ImageUploader` WebP desde cámara/galería)
- `/admin/finanzas` — `BillingPage` (cotizaciones/facturas Efectivo & Zelle, impresión PDF limpia y envío por WhatsApp)
- `/admin/blog` — `BlogAdminPage` (pestañas Blog con vista previa Markdown + Reseñas con aprobación/ocultado)
- `/admin/ajustes` — `SettingsPage` (estado conexión Supabase, info negocio, instalar PWA, reiniciar datos demo si aplica, cerrar sesión)

## 4. Criterios de Aceptación Verificables

1. Fidelidad visual precisa respecto a `media_1797708124405_1f0432fc.jpg` (escritorio) y `media_1797708124366_9ad8e1d1.jpg` (cliente móvil + admin móvil).
2. Todos los iconos propietarios de `icons/` integrados y optimizados en WebP dentro de `public/assets/icons/`.
3. `npm run build` compila limpio (TypeScript strict sin errores), genera `dist/sw.js` y `dist/manifest.webmanifest` con chunks separados (`vendor-react`, `vendor-supabase`, `vendor-ui`, `vendor-forms`).
4. `npx tsc --noEmit` y `oxlint` (si disponible o eslint/ts checks) sin errores.
5. SEO completo: `SeoHead` con Open Graph, Twitter Cards, canonical y JSON-LD (`DaySpa`/`HealthAndBeautyBusiness`, `BlogPosting`, `FAQPage`), además de `public/robots.txt` y `public/sitemap.xml`.
6. Despliegue Cloudflare ready: `public/_redirects` y `public/_headers`.
7. Inspección visual en navegador (escritorio `1440x900`, móvil `390x844` cliente y móvil `390x844` admin) verificando cero overflow horizontal, imágenes nítidas y contraste correcto.
