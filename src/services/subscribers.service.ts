// Fecha y hora: 2026-12-19 22:22:00-04:00
import { supabase } from '@/lib/supabase';
import type { Subscriber } from '@/types/domain';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

export const subscribersService = {
  async listAll(): Promise<{ items: Subscriber[]; totalCount: number }> {
    const client = requireClient();
    const { data, error, count } = await client
      .from('subscribers')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return { items: data ?? [], totalCount: count ?? (data?.length ?? 0) };
  },

  async subscribe(email: string, name?: string): Promise<Subscriber> {
    const client = requireClient();
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await client
      .from('subscribers')
      .insert({ email: cleanEmail, name: name?.trim() || null })
      .select()
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new Error('Este correo ya está suscrito a nuestras novedades.');
      }
      throw error;
    }
    return data;
  },
};
