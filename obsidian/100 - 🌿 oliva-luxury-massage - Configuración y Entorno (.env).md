---
title: ⚙️ Configuración y Entorno (.env)
project: oliva-luxury-massage
tags: [entorno, configuración, variables, scripts, rutas-api]
type: configuración
---

# ⚙️ Configuración del Entorno, Rutas API y Variables (.env)

## 📌 Datos Extraídos del Proyecto
* **Categoría**: Frontend Web (Vite / React SPA)
* **Punto de Entrada**: `src/index.ts`

### 🔑 Matriz de Variables de Entorno Detectadas

#### 📄 Archivo `.env.example`
| Variable | Valor (Sanitizado) | Estado |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | `https://tu-proyecto.supabase.co` | ✅ Presente |
| `VITE_SUPABASE_ANON_KEY` | `tu-a...lica` | ✅ Presente |
| `VITE_WHATSAPP_NUMBER` | `17043095428` | ✅ Presente |
| `VITE_SITE_URL` | `https://olivaluxurymassage.com` | ✅ Presente |
| `VITE_ADMIN_EMAIL` | `admin@olivaluxurymassage.com` | ✅ Presente |


---

### 🌐 Configuración del Entorno y Rutas API Consumidas

#### 📡 Endpoints Base y Servicios Configurados
- **Supabase Backend Services**:
  - **URL Base**: `EXPO_PUBLIC_SUPABASE_URL` / `VITE_SUPABASE_URL`
  - **Anon Key**: `EXPO_PUBLIC_SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY`
  - **Servicios Integrados**: PostgreSQL, Auth, Realtime WebSockets, Storage RLS.
- **Pollinations AI API**:
  - **URL Base**: `https://pollinations.ai/p/` & `https://text.pollinations.ai/`
  - **Recursos**: Generación multimedia de imágenes, audio, video y completado de modelos LLM.
- **Pasarela / Gateways de Pago & Bancos**:
  - Rutas transaccionales de pago móvil, depósitos bancarios y gestión de saldo de billetera integradas mediante Supabase RPC / REST endpoints.

---

### 📜 Scripts de Ejecución (`package.json`)
- `npm run dev`: `vite`
- `npm run build`: `tsc --noEmit && vite build`
- `npm run preview`: `vite preview`
- `npm run typecheck`: `tsc --noEmit`
- `npm run lint`: `oxlint src`
- `npm run sitemap`: `node scripts/20261219_153600_generate_sitemap.mjs`

---
## 🤖 Análisis de la IA: Seguridad y Entornos
* **Registro de Variables de Entorno**: Se han escaneado dinámicamente 5 variables de entorno. Se aplica una máscara de protección a credenciales sensibles para prevenir filtraciones en la documentación.
* **Manejo de Rutas API**: La aplicación centraliza la conexión con APIs externas mediante clientes instanciados en `src/lib/` (ej. Supabase SDK) y hooks reactivos en `src/hooks/queries/`.
* **Aislamiento de Entornos**: Asegurar que los archivos con credenciales reales (`.env.local`) permanezcan ignorados por Git y que únicamente las plantillas (`.env.example`) sean versionadas.

---
## 🔗 Referencias Relacionadas
[[000 - 🌿 oliva-luxury-massage - Visión General|🌿 Visión General]]
