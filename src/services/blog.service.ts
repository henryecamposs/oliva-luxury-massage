// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { loadDemoDb, saveDemoDb } from '@/lib/demoStore';
import { supabase } from '@/lib/supabase';
import { generateId, slugify } from '@/lib/utils';
import type { BlogPost } from '@/types/domain';

export type UpsertBlogPostInput = Omit<BlogPost, 'id' | 'created_at'> & { id?: string };

export const blogService = {
  async listPublished(): Promise<BlogPost[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    }
    return loadDemoDb()
      .blogPosts.filter((p) => p.is_published)
      .sort((a, b) => (b.published_at ?? b.created_at).localeCompare(a.published_at ?? a.created_at));
  },

  async listAll(): Promise<BlogPost[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    }
    return [...loadDemoDb().blogPosts].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getBySlug(slug: string): Promise<BlogPost | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    return loadDemoDb().blogPosts.find((p) => p.slug === slug && p.is_published) ?? null;
  },

  async upsert(input: UpsertBlogPostInput): Promise<BlogPost> {
    const slug = input.slug?.trim() || slugify(input.title);
    const published_at = input.is_published ? input.published_at || new Date().toISOString() : null;
    if (isSupabaseConfigured && supabase) {
      const { id, ...rest } = input;
      const payload = { ...rest, slug, published_at };
      const { data, error } = id
        ? await supabase.from('blog_posts').update(payload).eq('id', id).select().single()
        : await supabase.from('blog_posts').insert(payload).select().single();
      if (error) throw error;
      return data;
    }

    const db = loadDemoDb();
    const idx = input.id ? db.blogPosts.findIndex((p) => p.id === input.id) : -1;
    const saved: BlogPost = {
      ...input,
      id: input.id ?? generateId('post'),
      slug,
      published_at,
      created_at: idx >= 0 ? db.blogPosts[idx].created_at : new Date().toISOString(),
    };
    if (idx >= 0) db.blogPosts[idx] = saved;
    else db.blogPosts.unshift(saved);
    saveDemoDb(db);
    return saved;
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('blog_posts').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const db = loadDemoDb();
    db.blogPosts = db.blogPosts.filter((p) => p.id !== id);
    saveDemoDb(db);
  },

  async uploadCover(blob: Blob, fileName: string, fallbackDataUrl: string): Promise<string> {
    if (isSupabaseConfigured && supabase) {
      const path = `covers/${fileName}`;
      const { error } = await supabase.storage.from('blog-images').upload(path, blob, {
        contentType: 'image/webp',
        upsert: true,
      });
      if (error) throw error;
      const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
      return data.publicUrl;
    }
    return fallbackDataUrl;
  },
};
