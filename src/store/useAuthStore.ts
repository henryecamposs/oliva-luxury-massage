// Fecha y hora: 2026-12-19 15:50:00-04:00
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService, type AuthUser } from '@/services/auth.service';

interface AuthState {
  user: AuthUser | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  enterDemoMode: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      initialized: false,
      loading: false,
      error: null,
      init: async () => {
        try {
          const current = await authService.getCurrentUser();
          set({ user: current, initialized: true, error: null });
        } catch {
          set({ user: null, initialized: true });
        }
      },
      signIn: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const user = await authService.signIn(email, password);
          set({ user, loading: false, initialized: true });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'No se pudo iniciar sesión.';
          set({ loading: false, error: msg });
          throw err;
        }
      },
      enterDemoMode: async () => {
        set({ loading: true, error: null });
        try {
          const user = await authService.enterDemoMode();
          set({ user, loading: false, initialized: true });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'No se pudo activar el modo demo.';
          set({ loading: false, error: msg });
          throw err;
        }
      },
      signOut: async () => {
        await authService.signOut();
        set({ user: null, error: null });
      },
    }),
    {
      name: 'oliva-auth-store',
      partialize: (state) => ({ user: state.user }),
    }
  )
);
