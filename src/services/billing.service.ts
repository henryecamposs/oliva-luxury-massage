// Fecha y hora: 2026-12-19 23:24:00-04:00
import { supabase } from '@/lib/supabase';
import { createDocNumber } from '@/lib/utils';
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
  notes?: string;
  valid_until?: string | null;
}

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }
  return supabase;
}

async function generateSequentialDocNumber(docType: DocumentType): Promise<string> {
  const client = requireClient();
  const { data, error } = await client.rpc('next_doc_number', { p_doc_type: docType });
  if (!error && typeof data === 'string' && data.length > 0) {
    return data;
  }
  return createDocNumber(docType);
}

export const billingService = {
  async listAll(): Promise<QuoteInvoice[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('quotes_invoices')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async create(input: CreateBillingDocInput): Promise<QuoteInvoice> {
    const client = requireClient();
    const subtotal = input.items.reduce((acc, item) => acc + item.qty * item.unit_price, 0);
    const discount = Math.max(0, Math.min(input.discount, subtotal));
    const total = Math.max(0, subtotal - discount);
    const doc_number = await generateSequentialDocNumber(input.doc_type);

    const payload = {
      doc_number,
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
      notes: input.notes?.trim() || null,
      valid_until: input.valid_until || null,
    };

    const { data, error } = await client
      .from('quotes_invoices')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateStatus(id: string, status: DocumentStatus): Promise<QuoteInvoice> {
    const client = requireClient();
    const { data, error } = await client
      .from('quotes_invoices')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('quotes_invoices').delete().eq('id', id);
    if (error) throw error;
  },
};
