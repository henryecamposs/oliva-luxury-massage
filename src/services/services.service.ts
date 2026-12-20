// Fecha y hora: 2026-12-19 22:22:00-04:00
import { supabase } from '@/lib/supabase';
import { slugify } from '@/lib/utils';
import type { Service } from '@/types/domain';

export type UpsertServiceInput = Omit<Service, 'id' | 'created_at'> & { id?: string };

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

export const servicesService = {
  async listPublic(): Promise<Service[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async listAll(): Promise<Service[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async upsert(input: UpsertServiceInput): Promise<Service> {
    const client = requireClient();
    const { id, ...rest } = input;
    const payload = {
      ...rest,
      slug: input.slug?.trim() || slugify(input.title),
    };
    const { data, error } = id
      ? await client.from('services').update(payload).eq('id', id).select().single()
      : await client.from('services').insert(payload).select().single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('services').delete().eq('id', id);
    if (error) throw error;
  },

  async uploadImage(blob: Blob, fileName: string, _fallbackDataUrl: string): Promise<string> {
    const client = requireClient();
    const path = `catalog/${fileName}`;
    const { error } = await client.storage.from('service-images').upload(path, blob, {
      contentType: 'image/webp',
      upsert: true,
    });
    if (error) throw error;
    const { data } = client.storage.from('service-images').getPublicUrl(path);
    return data.publicUrl;
  },
};
