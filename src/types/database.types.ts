// Fecha y hora: 2026-12-19 23:22:00-04:00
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
  title_en: string | null;
  category: string;
  category_en: string | null;
  description: string;
  description_en: string | null;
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
  notes: string | null;
  valid_until: string | null;
  created_at: string;
};

type BlogPostRow = {
  id: string;
  slug: string;
  title: string;
  title_en: string | null;
  excerpt: string;
  excerpt_en: string | null;
  content_md: string;
  content_md_en: string | null;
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
  question_en: string | null;
  answer: string;
  answer_en: string | null;
  sort_order: number;
  is_active: boolean;
};

type SubscriberRow = {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
};

type BusinessSettingsRow = {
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
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      services: {
        Row: ServiceRow;
        Insert: Partial<Omit<ServiceRow, 'slug' | 'title' | 'description' | 'image_url'>> & {
          slug: string;
          title: string;
          description: string;
          image_url: string;
        };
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
        Insert: Partial<Omit<QuoteInvoiceRow, 'doc_number' | 'doc_type' | 'client_name' | 'items' | 'subtotal' | 'discount' | 'total' | 'payment_method' | 'status'>> & {
          doc_number: string;
          doc_type: DocumentType;
          client_name: string;
          items: InvoiceItem[];
          subtotal: number;
          discount: number;
          total: number;
          payment_method: BillingPaymentMethod;
          status: DocumentStatus;
        };
        Update: Partial<Omit<QuoteInvoiceRow, 'id'>>;
        Relationships: [];
      };
      blog_posts: {
        Row: BlogPostRow;
        Insert: Partial<Omit<BlogPostRow, 'slug' | 'title' | 'excerpt' | 'content_md'>> & {
          slug: string;
          title: string;
          excerpt: string;
          content_md: string;
        };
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
      business_settings: {
        Row: BusinessSettingsRow;
        Insert: Partial<BusinessSettingsRow> & { id: number };
        Update: Partial<Omit<BusinessSettingsRow, 'id'>>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_oliva_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      next_doc_number: {
        Args: { p_doc_type: string };
        Returns: string;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
