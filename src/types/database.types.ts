// Fecha y hora: 2026-12-19 16:08:00-04:00
import type {
  AppointmentStatus,
  BillingPaymentMethod,
  DocumentStatus,
  DocumentType,
  InvoiceItem,
  PaymentMethod,
  ServiceDuration,
} from './domain';

type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  icon_name: string;
  durations: ServiceDuration[];
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

type AppointmentRow = {
  id: string;
  client_name: string;
  client_phone: string;
  client_email: string | null;
  service_id: string | null;
  service_title: string;
  duration_minutes: number;
  price: number;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  payment_method: PaymentMethod;
  notes: string | null;
  created_at: string;
};

type QuoteInvoiceRow = {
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
  created_at: string;
};

type BlogPostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
};

type TestimonialRow = {
  id: string;
  client_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
};

type FaqRow = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
};

type SubscriberRow = {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      services: {
        Row: ServiceRow;
        Insert: Omit<ServiceRow, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<ServiceRow, 'id'>>;
        Relationships: [];
      };
      appointments: {
        Row: AppointmentRow;
        Insert: Omit<AppointmentRow, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<AppointmentRow, 'id'>>;
        Relationships: [];
      };
      quotes_invoices: {
        Row: QuoteInvoiceRow;
        Insert: Omit<QuoteInvoiceRow, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<QuoteInvoiceRow, 'id'>>;
        Relationships: [];
      };
      blog_posts: {
        Row: BlogPostRow;
        Insert: Omit<BlogPostRow, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<BlogPostRow, 'id'>>;
        Relationships: [];
      };
      testimonials: {
        Row: TestimonialRow;
        Insert: Omit<TestimonialRow, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<TestimonialRow, 'id'>>;
        Relationships: [];
      };
      faqs: {
        Row: FaqRow;
        Insert: Omit<FaqRow, 'id'> & { id?: string };
        Update: Partial<Omit<FaqRow, 'id'>>;
        Relationships: [];
      };
      subscribers: {
        Row: SubscriberRow;
        Insert: Omit<SubscriberRow, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<SubscriberRow, 'id'>>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_oliva_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
