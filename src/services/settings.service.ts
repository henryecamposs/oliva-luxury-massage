// Fecha y hora: 2026-12-19 23:22:00-04:00
import { siteConfig } from '@/config/site';
import { supabase } from '@/lib/supabase';
import type { BusinessSettings } from '@/types/domain';

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  id: 1,
  business_name: siteConfig.name,
  tagline: siteConfig.tagline,
  schedule_label: siteConfig.scheduleLabel,
  schedule_hours: siteConfig.scheduleHours,
  appointment_only_label: siteConfig.appointmentOnlyLabel,
  appointment_only_sub: siteConfig.appointmentOnlySub,
  payment_methods_label: siteConfig.paymentMethodsLabel,
  phone_primary: siteConfig.phones.primary,
  phone_primary_raw: siteConfig.phones.primaryRaw,
  phone_secondary: siteConfig.phones.secondary,
  phone_secondary_raw: siteConfig.phones.secondaryRaw,
  whatsapp_number: siteConfig.phones.primaryRaw,
  email: 'Mairenaana13@gmail.com',
  address: '',
  tiktok_handle: siteConfig.social.tiktokHandle,
  tiktok_url: siteConfig.social.tiktokUrl,
  instagram_handle: siteConfig.social.instagramHandle,
  instagram_url: siteConfig.social.instagramUrl,
  facebook_name: siteConfig.social.facebookName,
  facebook_url: siteConfig.social.facebookUrl,
  delete_pin: '13207',
};

export const settingsService = {
  async get(): Promise<BusinessSettings> {
    if (!supabase) return DEFAULT_BUSINESS_SETTINGS;
    const { data, error } = await supabase
      .from('business_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (error || !data) return DEFAULT_BUSINESS_SETTINGS;
    return { ...DEFAULT_BUSINESS_SETTINGS, ...data };
  },

  async save(input: Partial<Omit<BusinessSettings, 'id' | 'updated_at'>>): Promise<BusinessSettings> {
    if (!supabase) throw new Error('Supabase no está configurado.');
    const payload = {
      id: 1,
      ...input,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('business_settings')
      .upsert(payload)
      .select()
      .single();
    if (error) throw error;
    return { ...DEFAULT_BUSINESS_SETTINGS, ...data };
  },
};
