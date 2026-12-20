// Fecha y hora: 2026-12-19 22:22:00-04:00
import { supabase } from '@/lib/supabase';
import type {
  Appointment,
  AppointmentStatus,
  NewAppointmentInput,
  PaymentMethod,
} from '@/types/domain';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

export const appointmentsService = {
  async listAll(): Promise<Appointment[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('appointments')
      .select('*')
      .order('appointment_date', { ascending: false })
      .order('appointment_time', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async create(input: NewAppointmentInput): Promise<Appointment> {
    const client = requireClient();
    const payload = {
      client_name: input.client_name.trim(),
      client_phone: input.client_phone.trim(),
      client_email: input.client_email?.trim() || null,
      service_id: input.service_id,
      service_title: input.service_title,
      duration_minutes: input.duration_minutes,
      price: input.price,
      appointment_date: input.appointment_date,
      appointment_time: input.appointment_time,
      status: 'pending' as const,
      payment_method: 'pending' as const,
      notes: input.notes?.trim() || null,
    };

    const { data, error } = await client
      .from('appointments')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateStatus(
    id: string,
    status: AppointmentStatus,
    payment_method?: PaymentMethod
  ): Promise<Appointment> {
    const client = requireClient();
    const updates: { status: AppointmentStatus; payment_method?: PaymentMethod } = { status };
    if (payment_method) updates.payment_method = payment_method;
    const { data, error } = await client
      .from('appointments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('appointments').delete().eq('id', id);
    if (error) throw error;
  },
};
