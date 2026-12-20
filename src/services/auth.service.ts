// Fecha y hora: 2026-12-19 22:22:00-04:00
import { supabase } from '@/lib/supabase';

export interface AuthUser {
  id: string;
  email: string;
}

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado. Verifica VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY.');
  }
  return supabase;
}

export const authService = {
  async getCurrentUser(): Promise<AuthUser | null> {
    const client = requireClient();
    const { data } = await client.auth.getUser();
    if (!data.user) return null;
    return {
      id: data.user.id,
      email: data.user.email ?? '',
    };
  },

  async signIn(email: string, password: string): Promise<AuthUser> {
    const client = requireClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message || 'Credenciales inválidas. Verifica tu correo y contraseña.');
    }
    return {
      id: data.user.id,
      email: data.user.email ?? email,
    };
  },

  async signOut(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
  },
};
