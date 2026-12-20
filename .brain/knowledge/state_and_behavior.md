# State & Behavior — Oliva Luxury Massage

- **Separación de capas:** Las llamadas a datos viven exclusivamente en `src/services/*.service.ts`. Los stores Zustand (`src/store/`) gestionan estado compartido y caché local; los hooks (`src/hooks/`) exponen la API reactiva a las páginas.
- **Modo Híbrido Resiliente:** `isSupabaseConfigured` determina automáticamente si la app habla con Supabase real o con `demoStore` en `localStorage`. Ninguna pantalla falla ni queda vacía en preview.
- **Reserva + WhatsApp:** `BookingModal` valida con Zod, guarda la cita en `appointments` (`status='pending'`, `payment_method='pending'`), actualiza KPIs del panel y abre WhatsApp con el mensaje prellenado hacia `17043095428`.
- **Optimización de imágenes:** `optimizeImageToWebP` comprime fotos tomadas desde el celular a WebP (max `1200px`, calidad `0.82`) vía Canvas API antes de subir a Supabase Storage.
- **Higiene de fechas:** `getLocalTodayISO('America/Caracas')` evita desfases por medianoche UTC al calcular `Citas Hoy` e `Ingresos`.
- **Notificaciones:** `ToastProvider` ligero y accesible (`aria-live="polite"`).
