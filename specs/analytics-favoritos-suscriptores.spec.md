# Especificación Técnica: Analítica Web, Favoritos y Gestión de Suscriptores

**Fecha:** 2026-12-29 08:30:56-04:00  
**Estado:** Pendiente de aprobación  

---

## 1. Reglas de Negocio
1. **Registro de Visitas (`page_visits`):**
   - Cada vez que un visitante navega a una ruta pública (`/`, `/masajes`, `/blog`, `/blog/:slug`), se registra una visita anónima en Supabase con: ruta (`path`), `referrer`, idioma del navegador (`language`), tipo de dispositivo (`mobile` | `tablet` | `desktop`), `user_agent` y un identificador de sesión/visitante anónimo (`visitor_id` persistido en `localStorage`) para distinguir visitas totales vs. visitantes únicos.
   - No se registran rutas de `/admin/*` en la analítica pública.
2. **Favoritos (`site_favorites`):**
   - En el encabezado público (`PublicHeader`), se muestra un botón con ícono de corazón (`Heart`) para que el usuario marque la página como favorita.
   - Al hacer clic, se alterna el estado favorito en `localStorage` y se registra/actualiza en la tabla `site_favorites` de Supabase (con `visitor_id`, `is_favorite`, `user_agent`, `created_at`).
   - El panel de Analítica muestra el total de usuarios que marcaron la página como favorita y su listado/historial.
3. **Suscriptores y Envío de Información (`subscribers`):**
   - El formulario "Suscríbete a Novedades y Promociones" persiste el correo en `public.subscribers` (ya existente) sin duplicados.
   - En el panel de administración (`/admin/suscriptores` o pestaña dedicada), se listan todos los suscriptores con su fecha de registro (`America/Caracas` UTC-4) y un botón para **Enviar información** (individual o masivo) mediante:
     - **Email** (`mailto:` prellenado con asunto y mensaje personalizado, o envío vía Edge Function/Resend si se configura).
     - **Mensaje de contacto / WhatsApp** (enlace directo `https://wa.me/...` con el mensaje prellenado).

---

## 2. Contratos de Datos (SQL & TypeScript)

### Tablas Supabase (`supabase/20261229083056_analytics_favorites.sql`)
- `public.page_visits`:
  - `id uuid primary key default gen_random_uuid()`
  - `visitor_id text not null`
  - `path text not null`
  - `referrer text`
  - `device_type text not null` (`'mobile' | 'tablet' | 'desktop'`)
  - `language text`
  - `user_agent text`
  - `created_at timestamptz not null default now()`
- `public.site_favorites`:
  - `id uuid primary key default gen_random_uuid()`
  - `visitor_id text unique not null`
  - `is_favorite boolean not null default true`
  - `device_type text`
  - `created_at timestamptz not null default now()`
  - `updated_at timestamptz not null default now()`
- **Políticas RLS:**
  - `anon` y `authenticated` pueden hacer `INSERT` (y `UPSERT` en `site_favorites`).
  - Solo `public.is_oliva_admin()` puede hacer `SELECT` / `DELETE` en `page_visits`, `site_favorites` y `subscribers`.

### Interfaces TypeScript (`src/types/domain.ts`)
```ts
export interface PageVisit {
  id: string;
  visitor_id: string;
  path: string;
  referrer: string | null;
  device_type: 'mobile' | 'tablet' | 'desktop';
  language: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface SiteFavorite {
  id: string;
  visitor_id: string;
  is_favorite: boolean;
  device_type: string | null;
  created_at: string;
  updated_at: string;
}
```

---

## 3. Servicios y Endpoints
- `src/services/analytics.service.ts`:
  - `trackVisit(path: string): Promise<void>`
  - `toggleFavorite(isFavorite: boolean): Promise<void>`
  - `getSummary(): Promise<{ totalVisits: number; uniqueVisitors: number; totalFavorites: number; byPath: Record<string, number>; byDevice: Record<string, number>; recentVisits: PageVisit[]; favorites: SiteFavorite[] }>`
- `src/services/subscribers.service.ts`:
  - `subscribe(email: string): Promise<void>` (ya existente)
  - `listAll(): Promise<Subscriber[]>`
  - `remove(id: string): Promise<void>`

---

## 4. Componentes y Páginas Frontend
- **Header Público (`PublicHeader.tsx`):** Botón de corazón (`Heart`) con tooltip/aria-label traducido (`Agregar a favoritos` / `Add to favorites`).
- **Admin Analítica (`src/pages/admin/AnalyticsAdminPage.tsx`):** KPIs (Visitas totales, Visitantes únicos, Favoritos, Suscriptores), desglose por página y dispositivo, y tabla de visitas recientes y favoritos.
- **Admin Suscriptores (`src/pages/admin/SubscribersAdminPage.tsx`):** Listado de suscriptores con modal/acción para redactar asunto + mensaje y enviarlo por Email (`mailto:`) o WhatsApp.
- **Sidebar (`AdminLayout.tsx`):** Enlaces a **Analítica** (`/admin/analitica`) y **Suscriptores** (`/admin/suscriptores`).
