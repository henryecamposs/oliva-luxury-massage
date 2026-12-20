# Architecture Decision Log (ADR)

## 2026-12-19 15:35:00-04:00 — ADR-001: React 18 + Vite 6 + Tailwind v3.4 + Zustand + Supabase
- **Decisión:** Adoptar React 18.3, Vite 6, Tailwind CSS 3.4 con tokens CSS personalizados (`oliva-luxury`), Zustand con `persist` y Supabase PostgreSQL + Auth + Storage + RLS.
- **Motivo:** Cumple el 100% de la especificación técnica (`gemini-code-1797707399309.md`), evita fricciones de peer dependencies con Radix/Helmet y habilita despliegue estático ultrarrápido en Cloudflare Pages.

## 2026-12-19 15:40:00-04:00 — ADR-002: Optimización WebP de activos propietarios + fotografía coherente
- **Decisión:** Recortar alfa, redimensionar y convertir los 19 PNG/JPEG de `icons/` a WebP (4–20 KB por icono) y generar variantes claras (`*-light.webp`) para tarjetas oscuras `#2C3E1F`, además de 6 fotografías editoriales locales en WebP.
- **Motivo:** Preserva la identidad visual exacta de los mockups reduciendo el peso total de iconos de ~70 MB a < 400 KB.

## 2026-12-19 15:48:00-04:00 — ADR-003: Modo Demo Local Híbrido
- **Decisión:** Mantener respaldo local en `src/lib/demoStore.ts` únicamente cuando no existan credenciales Supabase válidas en `.env`, mostrando badge `Modo Demo Local` y permitiendo pruebas completas end-to-end.
- **Motivo:** Entrega funcional inmediata en modo desatendido y transición transparente a Supabase en producción.

## 2026-12-19 16:08:00-04:00 — ADR-004: Tipos `type` explícitos para `Database` de Supabase
- **Decisión:** Declarar filas de `src/types/database.types.ts` con `type` en lugar de `interface` y desestructurar `id` antes de `.update()`.
- **Motivo:** Compatibilidad estricta con `@supabase/supabase-js` v2.47+ bajo TypeScript `strict: true`.
