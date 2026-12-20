// Fecha y hora: 2026-12-19 22:22:00-04:00
import { supabase } from '@/lib/supabase';
import type { FaqItem, Testimonial } from '@/types/domain';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

export const testimonialsService = {
  async listApproved(): Promise<Testimonial[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('testimonials')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async listAll(): Promise<Testimonial[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async submitPublic(input: {
    client_name: string;
    rating: number;
    comment: string;
  }): Promise<Testimonial> {
    const client = requireClient();
    const payload = {
      client_name: input.client_name.trim(),
      rating: input.rating,
      comment: input.comment.trim(),
      is_approved: false,
    };
    const { data, error } = await client
      .from('testimonials')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async setApproval(id: string, is_approved: boolean): Promise<Testimonial> {
    const client = requireClient();
    const { data, error } = await client
      .from('testimonials')
      .update({ is_approved })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('testimonials').delete().eq('id', id);
    if (error) throw error;
  },

  async listFaqs(): Promise<FaqItem[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('faqs')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
};
