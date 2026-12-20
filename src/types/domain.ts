// Fecha y hora: 2026-12-19 23:22:00-04:00
export interface ServiceDuration {
  minutes: number;
  price: number;
}

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'cash' | 'zelle' | 'pending';
export type BillingPaymentMethod = 'cash' | 'zelle';
export type DocumentType = 'quote' | 'invoice';
export type DocumentStatus = 'draft' | 'sent' | 'paid';

export interface Service {
  id: string;
  slug: string;
  title: string;
  title_en?: string | null;
  category: string;
  category_en?: string | null;
  description: string;
  description_en?: string | null;
  image_url: string;
  icon_name: string;
  durations: ServiceDuration[];
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Appointment {
  id: string;
  client_name: string;
  client_phone: string;
  client_email: string | null;
  service_id: string | null;
  service_title: string;
  duration_minutes: number;
  price: number;
  appointment_date: string; // YYYY-MM-DD
  appointment_time: string; // HH:mm or HH:mm:ss
  status: AppointmentStatus;
  payment_method: PaymentMethod;
  notes: string | null;
  created_at: string;
}

export interface InvoiceItem {
  description: string;
  qty: number;
  unit_price: number;
}

export interface QuoteInvoice {
  id: string;
  doc_number: string;
  doc_type: DocumentType;
  appointment_id: string | null;
  client_name: string;
  client_phone: string | null;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  payment_method: BillingPaymentMethod;
  status: DocumentStatus;
  notes?: string | null;
  valid_until?: string | null;
  created_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  title_en?: string | null;
  excerpt: string;
  excerpt_en?: string | null;
  content_md: string;
  content_md_en?: string | null;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  question_en?: string | null;
  answer: string;
  answer_en?: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
}

export interface BusinessSettings {
  id: number;
  business_name: string;
  tagline: string;
  schedule_label: string;
  schedule_hours: string;
  appointment_only_label: string;
  appointment_only_sub: string;
  payment_methods_label: string;
  phone_primary: string;
  phone_primary_raw: string;
  phone_secondary: string;
  phone_secondary_raw: string;
  whatsapp_number: string;
  email: string;
  address: string;
  tiktok_handle: string;
  tiktok_url: string;
  instagram_handle: string;
  instagram_url: string;
  facebook_name: string;
  facebook_url: string;
  delete_pin: string;
  updated_at?: string;
}

export interface NewAppointmentInput {
  client_name: string;
  client_phone: string;
  client_email?: string;
  service_id: string;
  service_title: string;
  duration_minutes: number;
  price: number;
  appointment_date: string;
  appointment_time: string;
  notes?: string;
}
