// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { loadDemoDb, saveDemoDb } from '@/lib/demoStore';
import { supabase } from '@/lib/supabase';
import { generateId } from '@/lib/utils';
import type {
  Appointment,
  AppointmentStatus,
  NewAppointmentInput,
  PaymentMethod,
} from '@/types/domain';

export const appointmentsService = {
  async listAll(): Promise<Appointment[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: false })
        .order('appointment_time', { ascending: true });
      if (error) throw error;
      return data ?? [];
    }
    return [...loadDemoDb().appointments].sort((a, b) => {
      if (a.appointment_date !== b.appointment_date) {
        return b.appointment_date.localeCompare(a.appointment_date);
      }
      return a.appointment_time.localeCompare(b.appointment_time);
    });
  },

  async create(input: NewAppointmentInput): Promise<Appointment> {
    const payload: Omit<Appointment, 'id' | 'created_at'> = {
      client_name: input.client_name.trim(),
      client_phone: input.client_phone.trim(),
      client_email: input.client_email?.trim() || null,
      service_id: input.service_id,
      service_title: input.service_title,
      duration_minutes: input.duration_minutes,
      price: input.price,
      appointment_date: input.appointment_date,
      appointment_time: input.appointment_time,
      status: 'pending',
      payment_method: 'pending',
      notes: input.notes?.trim() || null,
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('appointments')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const db = loadDemoDb();
    const record: Appointment = {
      ...payload,
      id: generateId('apt'),
      created_at: new Date().toISOString(),
    };
    db.appointments.unshift(record);
    saveDemoDb(db);
    return record;
  },

  async updateStatus(
    id: string,
    status: AppointmentStatus,
    payment_method?: PaymentMethod
  ): Promise<Appointment> {
    if (isSupabaseConfigured && supabase) {
      const updates: { status: AppointmentStatus; payment_method?: PaymentMethod } = { status };
      if (payment_method) updates.payment_method = payment_method;
      const { data, error } = await supabase
        .from('appointments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const db = loadDemoDb();
    const target = db.appointments.find((a) => a.id === id);
    if (!target) throw new Error('Cita no encontrada.');
    target.status = status;
    if (payment_method) target.payment_method = payment_method;
    saveDemoDb(db);
    return { ...target };
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('appointments').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const db = loadDemoDb();
    db.appointments = db.appointments.filter((a) => a.id !== id);
    saveDemoDb(db);
  },
};
