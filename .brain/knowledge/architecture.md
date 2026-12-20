# Architecture — Oliva Luxury Massage

- **Tipo:** SPA Mobile-First + PWA instalable + Panel Administrativo (`/admin`)
- **Framework:** React 18.3 + Vite 6 + TypeScript (`strict: true`)
- **Estilos:** Tailwind CSS 3.4 con tokens semánticos (`src/styles/theme.css`) + `shadcn/ui` (Radix UI + CVA + `tailwind-merge`)
- **Estado:** Zustand (`useAuthStore`, `useServicesStore`, `useBookingStore`, `useAdminStore`, `useThemeStore`) con persistencia en `localStorage`
- **Backend / BaaS:** Supabase (`@supabase/supabase-js`) — PostgreSQL + Auth + Storage + RLS (`supabase/schema.sql`) con respaldo local transparente (`src/lib/demoStore.ts`) cuando `.env` no está configurado
- **Routing:** `react-router-dom` v6 con code splitting (`React.lazy` + `Suspense`) en todas las rutas secundarias y `/admin/*`
- **Formularios:** `react-hook-form` + `zod` + `@hookform/resolvers`
- **SEO:** `react-helmet-async` + JSON-LD (`DaySpa`, `FAQPage`, `BlogPosting`) + `robots.txt` + `sitemap.xml`
- **PWA:** `vite-plugin-pwa` (Workbox: `CacheFirst` en fuentes/assets, `StaleWhileRevalidate` en catálogo Supabase, `NetworkOnly` en Auth/mutaciones)
- **Despliegue:** Cloudflare Pages (`public/_redirects`, `public/_headers`)

## Estructura de `src/`

- `config/` — `env.ts`, `site.ts`
- `lib/` — `supabase.ts`, `utils.ts`, `imageOptimizer.ts`, `demoStore.ts`
- `types/` — `domain.ts`, `database.types.ts`
- `services/` — Capa pura sin estado React (`auth`, `services`, `appointments`, `billing`, `blog`, `testimonials`, `subscribers`)
- `store/` — Stores Zustand globales
- `hooks/` — `useServices`, `useAppointments`, `useBilling`, `useBlog`, `useWhatsApp`, `usePWAInstall`
- `components/` — `ui/`, `seo/`, `layout/`, `shared/`
- `pages/` — `public/` y `admin/`
- `routes/` — `AppRouter.tsx`, `ProtectedRoute.tsx`
