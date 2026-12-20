// Fecha y hora: 2026-12-19 22:21:00-04:00
export const env = {
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '',
  supabaseAnonKey:
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    '',
  whatsappNumber: ((import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() || '17043095428').replace(/\D/g, ''),
  siteUrl: ((import.meta.env.VITE_SITE_URL as string | undefined)?.trim() || 'https://oliva-luxury-massage.pages.dev').replace(/\/$/, ''),
  adminEmail: (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() || 'Mairenaana13@gmail.com',
} as const;

export const isSupabaseConfigured =
  env.supabaseUrl.startsWith('https://') &&
  !env.supabaseUrl.includes('tu-proyecto') &&
  env.supabaseAnonKey.length > 20 &&
  !env.supabaseAnonKey.includes('tu-anon-key');
