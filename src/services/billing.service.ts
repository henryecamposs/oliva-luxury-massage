// Fecha y hora: 2026-12-19 15:48:00-04:00
import { isSupabaseConfigured } from '@/config/env';
import { loadDemoDb, saveDemoDb } from '@/lib/demoStore';
import { supabase } from '@/lib/supabase';
import { createDocNumber, generateId } from '@/lib/utils';
import type {
  BillingPaymentMethod,
  DocumentStatus,
  DocumentType,
  InvoiceItem,
  QuoteInvoice,
} from '@/types/domain';

export interface CreateBillingDocInput {
  doc_type: DocumentType;
  client_name: string;
  client_phone?: string;
  appointment_id?: string | null;
  items: InvoiceItem[];
  discount: number;
  payment_method: BillingPaymentMethod;
  status: DocumentStatus;
}

export const billingService = {
  async listAll(): Promise<QuoteInvoice[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('quotes_invoices')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    }
    return [...loadDemoDb().quotesInvoices].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  },

  async create(input: CreateBillingDocInput): Promise<QuoteInvoice> {
    const subtotal = input.items.reduce((acc, item) => acc + item.qty * item.unit_price, 0);
    const discount = Math.max(0, Math.min(input.discount, subtotal));
    const total = Math.max(0, subtotal - discount);

    const payload: Omit<QuoteInvoice, 'id' | 'created_at'> = {
      doc_number: createDocNumber(input.doc_type),
      doc_type: input.doc_type,
      appointment_id: input.appointment_id ?? null,
      client_name: input.client_name.trim(),
      client_phone: input.client_phone?.trim() || null,
      items: input.items,
      subtotal,
      discount,
      total,
      payment_method: input.payment_method,
      status: input.status,
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('quotes_invoices')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const db = loadDemoDb();
    const record: QuoteInvoice = {
      ...payload,
      id: generateId('doc'),
      created_at: new Date().toISOString(),
    };
    db.quotesInvoices.unshift(record);
    saveDemoDb(db);
    return record;
  },

  async updateStatus(id: string, status: DocumentStatus): Promise<QuoteInvoice> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('quotes_invoices')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const db = loadDemoDb();
    const target = db.quotesInvoices.find((d) => d.id === id);
    if (!target) throw new Error('Documento no encontrado.');
    target.status = status;
    saveDemoDb(db);
    return { ...target };
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('quotes_invoices').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const db = loadDemoDb();
    db.quotesInvoices = db.quotesInvoices.filter((d) => d.id !== id);
    saveDemoDb(db);
  },
};
