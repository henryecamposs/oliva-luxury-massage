// Fecha y hora: 2026-12-19 15:46:00-04:00
export const env = {
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '',
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '',
  whatsappNumber: ((import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() || '17043095428').replace(/\D/g, ''),
  siteUrl: ((import.meta.env.VITE_SITE_URL as string | undefined)?.trim() || 'https://olivaluxurymassage.com').replace(/\/$/, ''),
  adminEmail: (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() || 'admin@olivaluxurymassage.com',
} as const;

export const isSupabaseConfigured =
  env.supabaseUrl.startsWith('https://') &&
  !env.supabaseUrl.includes('tu-proyecto') &&
  env.supabaseAnonKey.length > 20 &&
  !env.supabaseAnonKey.includes('tu-anon-key');
