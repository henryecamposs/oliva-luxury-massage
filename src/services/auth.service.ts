// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { supabase } from '@/lib/supabase';

const DEMO_AUTH_KEY = 'oliva-luxury-demo-admin-session';

export interface AuthUser {
  id: string;
  email: string;
  isDemo: boolean;
}

export const authService = {
  async getCurrentUser(): Promise<AuthUser | null> {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return null;
      return {
        id: data.user.id,
        email: data.user.email ?? 'admin@olivaluxurymassage.com',
        isDemo: false,
      };
    }

    if (typeof window !== 'undefined' && window.localStorage.getItem(DEMO_AUTH_KEY) === 'true') {
      return {
        id: 'demo-admin',
        email: 'karolina@olivaluxurymassage.com',
        isDemo: true,
      };
    }
    return null;
  },

  async signIn(email: string, password: string): Promise<AuthUser> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        throw new Error(error?.message || 'Credenciales inválidas. Verifica tu correo y contraseña.');
      }
      return {
        id: data.user.id,
        email: data.user.email ?? email,
        isDemo: false,
      };
    }

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DEMO_AUTH_KEY, 'true');
    }
    return {
      id: 'demo-admin',
      email: email || 'karolina@olivaluxurymassage.com',
      isDemo: true,
    };
  },

  async enterDemoMode(): Promise<AuthUser> {
    if (isSupabaseConfigured) {
      throw new Error('Supabase está activo. Inicia sesión con tu cuenta administradora.');
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DEMO_AUTH_KEY, 'true');
    }
    return {
      id: 'demo-admin',
      email: 'karolina@olivaluxurymassage.com',
      isDemo: true,
    };
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(DEMO_AUTH_KEY);
    }
  },
};
