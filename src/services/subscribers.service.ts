// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { loadDemoDb, saveDemoDb } from '@/lib/demoStore';
import { supabase } from '@/lib/supabase';
import { generateId } from '@/lib/utils';
import type { Subscriber } from '@/types/domain';

export const subscribersService = {
  async listAll(): Promise<{ items: Subscriber[]; totalCount: number }> {
    if (isSupabaseConfigured && supabase) {
      const { data, error, count } = await supabase
        .from('subscribers')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return { items: data ?? [], totalCount: count ?? (data?.length ?? 0) };
    }
    const db = loadDemoDb();
    return {
      items: [...db.subscribers].sort((a, b) => b.created_at.localeCompare(a.created_at)),
      totalCount: db.baseSubscriberCount + db.subscribers.length,
    };
  },

  async subscribe(email: string, name?: string): Promise<Subscriber> {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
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
    }

    const db = loadDemoDb();
    if (db.subscribers.some((s) => s.email.toLowerCase() === cleanEmail)) {
      throw new Error('Este correo ya está suscrito a nuestras novedades.');
    }
    const record: Subscriber = {
      id: generateId('sub'),
      email: cleanEmail,
      name: name?.trim() || null,
      created_at: new Date().toISOString(),
    };
    db.subscribers.unshift(record);
    saveDemoDb(db);
    return record;
  },
};
