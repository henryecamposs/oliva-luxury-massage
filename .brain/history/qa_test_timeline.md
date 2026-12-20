# QA Test Timeline — Oliva Luxury Massage

## v1.0.0 — 2026-12-19

### Ronda 1 — Verificación Estática y Compilación
- `tsc --noEmit`: Detectados 11 errores de compatibilidad `interface` vs `type` en `database.types.ts` y `id` en payloads `.update()`. Corregidos → **0 errores**.
- `oxlint src`: **0 warnings, 0 errors** (62 archivos, 99 reglas).
- `impeccable detect.mjs --json src/pages src/components`: **`[]` (0 hallazgos)**.
- `vite build`: Inicialmente con warning `Circular chunk: vendor-react -> vendor-ui -> vendor-react`. Corregido con función `manualChunks(id)` → **0 warnings, build limpio en 7.83s, `dist/sw.js` y `dist/manifest.webmanifest` generados**.

### Ronda 2 — Inspección Visual en Navegador (`vite preview` en `http://localhost:4173`)
- Bloqueo inicial detectado: `TypeError: Cannot set properties of undefined (setting 'Children')` causado por el ciclo de chunks `vendor-react`/`vendor-ui`. Tras corregir `vite.config.ts`, **0 errores de consola y 0 fallas de red** en todas las rutas.
- Escritorio `1440×900`: Hero, Masajes de Firma, 5 Inclusiones, Quiénes Somos, Testimonios, Consejos, FAQ, Suscripción, Footer con QR TikTok y `BookingModal` verificados visualmente.
- Móvil público `390×844` y móvil admin `390×844`: Detectados y corregidos:
  1. Contraste de ítems inactivos en barras inferiores móviles (`text-ivory/85` fallaba por variable hex sin tripletes RGB).
  2. Colisión de etiquetas `COMPRESAS HERBALES` / `ATENCIÓN PERSONALIZADA` en `390px`.
  3. Onda dorada curva del hero muy delgada en escritorio.
  4. Flash breve de carga en miniaturas circulares (`loading="lazy"` removido).
  5. Padding inferior en `/admin` y posicionamiento del FAB WhatsApp móvil.

### Ronda 3 — Re-verificación Visual Post-Fix
- Escritorio `1440×900` (`step_126_shot_1.png`): Onda dorada `HeroGoldWave` visible y prominente gracias a `useId()`, titular H1 en 2 líneas (`Bienestar y Relajación / de Lujo`), 0 errores de consola y 0 overflow horizontal.
- Móvil público `390×844` (`step_104_shot_2.png`, `step_104_shot_3.png`): Los 5 accesos del bottom bar (`Inicio`, `Masajes`, `Citas`, `Blog`, `Contacto`) y los 5 iconos con sus etiquetas (`Aromaterapia`, `Toallas Calientes`, `Piedras Calientes`, `Compresas Herbales`, `Atención Personalizada`) se renderizan con alto contraste y sin colisión ni solapamiento del FAB.
- Móvil admin `390×844` (`step_111_shot_1.png`, `step_126_shot_2.png`): KPIs (`10`, `$1,240`, `185`), citas priorizadas (`Laura M.`, `Carlos R.`, `Sofía G.`), las 3 tarjetas `Acciones Rápidas` completas y `63.1px` de margen sobre la barra inferior fija.
