# Design System — Oliva Luxury Massage

## 1. Visual World & Direction Contract

- **THESIS:** Santuario mediterráneo de bienestar sobre papel marfil cálido, líneas botánicas de oliva y acentos de oro antiguo — fiel a los mockups oficiales de escritorio, móvil y administración, rechazando plantillas genéricas SaaS o fondos neón.
- **OWN-WORLD:** Superficies `#FBF6EB` (marfil) y `#F5F0E6` (crema), tarjetas `#FFFCF5`/`#FFFFFF` con borde fino dorado `1px solid rgba(197, 155, 67, 0.45)`, tinta principal verde oliva profundo `#2C3E1F`, acento dorado antiguo `#C59B43` (hover `#A67F2E`), estados confirmados `#455A33`, e iconografía botánica propietaria de `icons/`.
- **STORY:** En segundos el visitante siente serenidad, confianza artesanal y transparencia total de precios (`60/70/80/90 min`); entiende qué incluye cada sesión y agenda en dos pasos vía Supabase + WhatsApp.
- **FIRST VIEWPORT:** Cabecera limpia con borde dorado fino (`logo` izquierda, 6 enlaces + CTA dorado `Agendar por WhatsApp` derecha). Hero asimétrico que funde el marfil izquierdo (`Relax • Renew • Revive` en script dorado, H1 `Bienestar y Relajación de Lujo`, subtítulo y par de CTAs) con `banner.jpeg` a la derecha, rematado por una onda dorada curva (`S-wave`) que abre paso a `MASAJES DE FIRMA`.
- **FORM:** Aplicación web editorial de conversión (`Persuade`) + consola operativa móvil-first (`Operate`) unificadas bajo el mismo sistema visual Oliva Luxury.

## 2. Color Tokens

| Token | CSS Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Ivory Ground | `--bg-ivory` | `#FBF6EB` | Lienzo principal público y admin |
| Cream Surface | `--bg-cream` | `#F5F0E6` | Bandas secundarias (suscripción, hovers, chips) |
| Card Surface | `--surface-card` | `#FFFFFF` / `#FFFCF5` | Tarjetas de masajes, KPIs, citas, blog |
| Olive Deep | `--olive-deep` | `#2C3E1F` | Títulos, footer, bottom bars móviles, botones oscuros admin |
| Olive Mid | `--olive-mid` | `#455A33` | Hover de oliva, badge `Confirmada`, iconos secundarios |
| Olive Muted | `--olive-muted` | `#4F5E44` | Párrafos y subtítulos con contraste >= 4.5:1 sobre marfil |
| Gold Accent | `--gold-accent` | `#C59B43` | Botones CTA primarios, bordes `1px`, divisores, script, estrellas |
| Gold Dark | `--gold-dark` | `#A67F2E` | Hover de CTA dorado, texto pequeño de acento con alto contraste |
| Gold Soft | `--gold-soft` | `#E3C987` | Gradiente onda hero y trazos decorativos sobre oliva oscuro |
| WhatsApp | `--whatsapp` | `#25D366` | Token reservado para acentos nativos WhatsApp |

## 3. Typography

- **Display / Headings (`font-serif`):** `Playfair Display` (500, 600, 700). Tracking `-0.01em` a `0.04em` en encabezados uppercase con ornamentos.
- **Decorative Script (`font-script`):** `Cormorant Garamond` italic (500, 600) para *"Relax • Renew • Revive"* y citas breves.
- **Body / UI (`font-sans`):** `Plus Jakarta Sans` (400, 500, 600, 700). `tabular-nums` obligatorio en precios, horarios, KPIs y facturación.

## 4. Elevation, Borders & Radii

- **Tarjetas públicas y admin:** Borde único dorado `1px solid rgba(197, 155, 67, 0.45)`, fondo `#FFFCF5`/`#FFFFFF`, radio `12px–14px` (`rounded-xl`), sombra ambiental cálida ultra-suave (`0 6px 20px -12px rgba(44, 62, 31, 0.14)`).
- **Botones:** Radio `8px` (`rounded-lg`), altura mínima `42px` (desktop) / `44px` (móvil).
- **Pills de estado / badges:** Radio completo (`rounded-full`) exclusivamente para estados (`Confirmada`, `Pendiente`, `Completada`, `Admin`).
- **Imágenes de servicios:** Recorte circular perfecto (`rounded-full`) con anillo marfil y sello circular oliva inferior derecho con símbolo botánico.

## 5. Custom Brand Icon Map (`public/assets/icons/`)

Todos los iconos se recortan con `PIL`, se convierten a WebP transparente y se preservan en sus colores oficiales oliva/oro:
- `logo-oliva.webp` ← `icons/logo.png` (header desktop/móvil y footer)
- `logo-oliva-stacked.webp` ← `icons/icon (1).png` (login admin y marca compacta)
- `aromaterapia.webp` ← `icons/icon (11).png`
- `toallas-calientes.webp` ← `icons/icon (2).png`
- `piedras-calientes.webp` ← `icons/icon (3).png`
- `compresas-herbales.webp` ← `icons/icon (4).png`
- `atencion-personalizada.webp` ← `icons/icon (5).png`
- `whatsapp.webp` ← `icons/icon (6).png`
- `citas.webp` ← `icons/icon (7).png`
- `camara-servicios.webp` ← `icons/icon (8).png`
- `facturacion.webp` ← `icons/icon (9).png`
- `blog.webp` ← `icons/icon (10).png`
- `horario.webp` ← `icons/icon (12).png`
- `oliva-loto.webp` ← `icons/icon (13).png`
- `perfil-admin.webp` ← `icons/icon (14).png`
- `ajustes.webp` ← `icons/icon (15).png`
- `inicio.webp` ← `icons/icon (16).png`

## 6. Motion & Accessibility

- Una sola coreografía editorial suave: entrada ascendente sutil (`16px`, `480ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) en el hero, manteniendo contenido visible por defecto y deshabilitada bajo `prefers-reduced-motion: reduce`.
- Micro-interacciones de `180ms–220ms` en transiciones de color, borde y elevación de tarjetas.
- En el panel `/admin`, cero ornamentación superflua: máxima legibilidad, foco inmediato en KPIs, agenda y acciones de un toque.
