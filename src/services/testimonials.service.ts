// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { loadDemoDb, saveDemoDb } from '@/lib/demoStore';
import { supabase } from '@/lib/supabase';
import { generateId } from '@/lib/utils';
import type { FaqItem, Testimonial } from '@/types/domain';

export const testimonialsService = {
  async listApproved(): Promise<Testimonial[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    }
    return loadDemoDb()
      .testimonials.filter((t) => t.is_approved)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async listAll(): Promise<Testimonial[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    }
    return [...loadDemoDb().testimonials].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async submitPublic(input: {
    client_name: string;
    rating: number;
    comment: string;
  }): Promise<Testimonial> {
    const payload = {
      client_name: input.client_name.trim(),
      rating: input.rating,
      comment: input.comment.trim(),
      is_approved: false,
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('testimonials')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    const db = loadDemoDb();
    const record: Testimonial = {
      ...payload,
      id: generateId('test'),
      created_at: new Date().toISOString(),
    };
    db.testimonials.unshift(record);
    saveDemoDb(db);
    return record;
  },

  async setApproval(id: string, is_approved: boolean): Promise<Testimonial> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('testimonials')
        .update({ is_approved })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    const db = loadDemoDb();
    const target = db.testimonials.find((t) => t.id === id);
    if (!target) throw new Error('Testimonio no encontrado.');
    target.is_approved = is_approved;
    saveDemoDb(db);
    return { ...target };
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('testimonials').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const db = loadDemoDb();
    db.testimonials = db.testimonials.filter((t) => t.id !== id);
    saveDemoDb(db);
  },

  async listFaqs(): Promise<FaqItem[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('faqs')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return data ?? [];
    }
    return loadDemoDb()
      .faqs.filter((f) => f.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  },
};
