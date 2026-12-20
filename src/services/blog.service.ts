// Fecha y hora: 2026-12-19 22:22:00-04:00
import { supabase } from '@/lib/supabase';
import { slugify } from '@/lib/utils';
import type { BlogPost } from '@/types/domain';

export type UpsertBlogPostInput = Omit<BlogPost, 'id' | 'created_at'> & { id?: string };

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

export const blogService = {
  async listPublished(): Promise<BlogPost[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .eq('is_published', true)
      .order('published_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async listAll(): Promise<BlogPost[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async getBySlug(slug: string): Promise<BlogPost | null> {
    const client = requireClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async upsert(input: UpsertBlogPostInput): Promise<BlogPost> {
    const client = requireClient();
    const { id, ...rest } = input;
    const payload = {
      ...rest,
      slug: input.slug?.trim() || slugify(input.title),
      published_at: input.is_published ? input.published_at || new Date().toISOString() : null,
    };
    const { data, error } = id
      ? await client.from('blog_posts').update(payload).eq('id', id).select().single()
      : await client.from('blog_posts').insert(payload).select().single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('blog_posts').delete().eq('id', id);
    if (error) throw error;
  },

  async uploadCover(blob: Blob, fileName: string, _fallbackDataUrl: string): Promise<string> {
    const client = requireClient();
    const path = `covers/${fileName}`;
    const { error } = await client.storage.from('blog-images').upload(path, blob, {
      contentType: 'image/webp',
      upsert: true,
    });
    if (error) throw error;
    const { data } = client.storage.from('blog-images').getPublicUrl(path);
    return data.publicUrl;
  },
};
