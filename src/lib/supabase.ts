// Fecha y hora: 2026-12-19 15:46:00-04:00
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';
import { env, isSupabaseConfigured } from '@/config/env';

export const supabase = isSupabaseConfigured
  ? createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
