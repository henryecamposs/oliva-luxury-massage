# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Clientes locales y recurrentes (Mobile-first):** Personas que buscan servicios de masaje terapéutico, relajante o de lujo con atención personalizada, reserva rápida por WhatsApp y claridad inmediata de precios y duraciones.
- **Propietaria / Administradora del Spa (Karolina Mairena y equipo):** Opera el negocio mayormente desde el teléfono celular entre sesiones; necesita confirmar citas con un toque, responder por WhatsApp, publicar servicios con fotos comprimidas desde cámara, emitir cotizaciones/facturas (Efectivo / Zelle) y moderar blog y reseñas.

## Product Purpose

**Oliva Luxury Massage** es una aplicación web progresiva (PWA) ultrarrápida y optimizada para SEO que unifica:
1. Un sitio público cálido y de alta gama que convierte visitas en reservas confirmadas registradas en Supabase y enviadas al instante por WhatsApp.
2. Un panel administrativo móvil-first (`/admin`) que centraliza agenda diaria, catálogo, facturación (Efectivo / Zelle), blog, reseñas y suscriptores.

## Positioning

Combina un catálogo de masajes de firma con reserva directa en dos pasos (persistencia en base de datos + mensaje prellenado a WhatsApp) y una consola administrativa pensada para operarse con una sola mano desde el móvil, sin fricción de sistemas genéricos ni software pesado de escritorio.

## Operating Context

- Atención exclusivamente **Solo con Cita**, horario diario **9:00 AM – 8:30 PM**.
- Métodos de pago aceptados: **Efectivo** y **Zelle**.
- Teléfonos de contacto y WhatsApp: **704-309-5428** (principal) y **984-833-7782** (secundario).
- Redes sociales oficiales: TikTok `@olivalux`, Instagram `oliva_luxury_masaje`, Facebook `Karolina Mairena`.
- Uso intensivo en smartphones Android/iOS (PWA instalable con Workbox) y despliegue estático en Cloudflare Pages.

## Capabilities and Constraints

- **Stack obligatorio:** React + Vite + TypeScript (strict), Tailwind CSS, shadcn/ui (Radix + CVA), Zustand (`persist`), Supabase (PostgreSQL + Auth + Storage + RLS), React Router v6+ con lazy loading, React Hook Form + Zod, `react-helmet-async` + JSON-LD, `vite-plugin-pwa`.
- **Modo resiliente (Inferred from unattended build without `.env`):** Mientras no existan `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, la aplicación opera en un modo demo local persistido en `localStorage` claramente etiquetado, y pasa automáticamente a Supabase real al configurar `.env`.
- **Idioma:** Español (con eslogan oficial de marca en inglés *"Relax • Renew • Revive"* y nombre *"Oliva Luxury Massage"*).
- **Límites explícitos / Pendientes de confirmar con el negocio (Inferred placeholders):**
  - URL de producción definitiva para etiquetas canonical/sitemap (placeholder `https://olivaluxurymassage.com`).
  - Dirección física exacta (no incluida en el brief; omitida hasta confirmarse).
  - Credenciales de Supabase y correo administrador autorizado.

## Brand Commitments

- **Nombre:** Oliva Luxury Massage (`Oliva Spa` como `short_name` en PWA).
- **Eslogan:** *Relax • Renew • Revive*
- **Activos oficiales vinculantes:**
  - `icons/logo.png` (logotipo horizontal oficial) y `icons/icon (1).png` (logotipo apilado).
  - `icons/banner.jpeg` (fotografía hero oficial con velas, aceite de oliva, toallas enrolladas y piedras calientes sobre travertino).
  - `icons/icon (2).png` a `icons/icon (16).png` (sistema propietario de iconografía lineal en verde oliva `#2C3E1F` y dorado antiguo `#C59B43`).
- **Referencias visuales vinculantes:** Mockups oficiales en `prototipo/` y adjuntos por el usuario (vista escritorio, vista cliente móvil y panel administrativo móvil).

## Evidence on Hand

- Especificación funcional y técnica completa (`gemini-code-1797707399309.md`).
- 2 mockups de alta fidelidad (escritorio y dúo móvil cliente/admin).
- 19 archivos de marca e iconografía en `icons/`.
- Precios, horarios, teléfonos, redes y nombres de servicios provistos por la especificación.
- **Ausencias marcadas como demostrativas (sintéticas):** Fotografía editorial de servicios/terapeuta/artículos de blog generada para este entregable, métricas KPI del día (`10` citas, `$1,240`, `185` suscriptores), agenda de ejemplo y artículos completos del blog — reemplazables desde `/admin` una vez conectada la cuenta real.

## Product Principles

1. **Reserva sin fricción:** Ningún visitante debe estar a más de un toque de agendar por WhatsApp o elegir fecha/duración.
2. **Operación real en el pulgar:** El panel `/admin` se usa entre citas; controles grandes (`>= 44px`), acciones de un toque y navegación inferior fija.
3. **Respeto absoluto a la marca:** Todos los iconos personalizados, logotipo, banner y paleta oficial gobiernan tanto la vista pública como la administrativa.
4. **Velocidad y visibilidad SEO:** Imágenes optimizadas a WebP, lazy loading del módulo admin, `Skeleton` para CLS = 0 y datos estructurados JSON-LD.

## Accessibility & Inclusion

- Contraste mínimo WCAG AA (`>= 4.5:1` en texto normal, `>= 3:1` en títulos grandes).
- Navegación por teclado, foco visible en verde oliva/dorado, `aria-label` en botones de solo icono y respeto a `prefers-reduced-motion`.
- Objetivos táctiles mínimos de `44x44px` en controles móviles.
