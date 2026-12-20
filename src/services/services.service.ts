// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { loadDemoDb, saveDemoDb } from '@/lib/demoStore';
import { supabase } from '@/lib/supabase';
import { generateId, slugify } from '@/lib/utils';
import type { Service } from '@/types/domain';

export type UpsertServiceInput = Omit<Service, 'id' | 'created_at'> & { id?: string };

export const servicesService = {
  async listPublic(): Promise<Service[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return data ?? [];
    }
    return loadDemoDb()
      .services.filter((s) => s.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  },

  async listAll(): Promise<Service[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return data ?? [];
    }
    return loadDemoDb().services.sort((a, b) => a.sort_order - b.sort_order);
  },

  async upsert(input: UpsertServiceInput): Promise<Service> {
    const slug = input.slug?.trim() || slugify(input.title);
    if (isSupabaseConfigured && supabase) {
      const { id, ...rest } = input;
      const payload = {
        ...rest,
        slug,
      };
      const { data, error } = id
        ? await supabase.from('services').update(payload).eq('id', id).select().single()
        : await supabase.from('services').insert(payload).select().single();
      if (error) throw error;
      return data;
    }

    const db = loadDemoDb();
    const existingIdx = input.id ? db.services.findIndex((s) => s.id === input.id) : -1;
    const saved: Service = {
      ...input,
      id: input.id ?? generateId('srv'),
      slug,
      created_at: existingIdx >= 0 ? db.services[existingIdx].created_at : new Date().toISOString(),
    };
    if (existingIdx >= 0) db.services[existingIdx] = saved;
    else db.services.push(saved);
    saveDemoDb(db);
    return saved;
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const db = loadDemoDb();
    db.services = db.services.filter((s) => s.id !== id);
    saveDemoDb(db);
  },

  async uploadImage(blob: Blob, fileName: string, fallbackDataUrl: string): Promise<string> {
    if (isSupabaseConfigured && supabase) {
      const path = `catalog/${fileName}`;
      const { error } = await supabase.storage.from('service-images').upload(path, blob, {
        contentType: 'image/webp',
        upsert: true,
      });
      if (error) throw error;
      const { data } = supabase.storage.from('service-images').getPublicUrl(path);
      return data.publicUrl;
    }
    return fallbackDataUrl;
  },
};
