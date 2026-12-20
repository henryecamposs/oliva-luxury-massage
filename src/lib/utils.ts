// Fecha y hora: 2026-12-19 15:46:00-04:00
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { env } from '@/config/env';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasCents = Math.abs(safe % 1) > 0.001;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(safe);
}

/**
 * Obtiene la fecha local YYYY-MM-DD respetando zona horaria America/Caracas (UTC-4)
 * para evitar solapamientos con medianoche UTC.
 */
export function getLocalTodayISO(timeZone = 'America/Caracas'): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function formatDisplayTime(timeStr: string): string {
  const [hRaw = '0', mRaw = '00'] = timeStr.split(':');
  const h = Number(hRaw);
  const m = mRaw.slice(0, 2);
  if (Number.isNaN(h)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${m} ${period}`;
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildWhatsAppUrl(message: string, phoneOverride?: string): string {
  const target = (phoneOverride ?? env.whatsappNumber).replace(/\D/g, '');
  const normalized = target.length === 10 ? `1${target}` : target || '17043095428';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const COUNTRY_CODES = [
  { code: '+1', label: 'US / CA (+1)' },
  { code: '+58', label: 'VE (+58)' },
  { code: '+57', label: 'CO (+57)' },
  { code: '+52', label: 'MX (+52)' },
  { code: '+505', label: 'NI (+505)' },
  { code: '+34', label: 'ES (+34)' },
  { code: '+504', label: 'HN (+504)' },
  { code: '+503', label: 'SV (+503)' },
  { code: '+502', label: 'GT (+502)' },
  { code: '+507', label: 'PA (+507)' },
  { code: '+1809', label: 'DO (+1809)' },
] as const;

export function formatPhoneWithCountryCode(countryCode: string, localNumber: string): string {
  const cleanCode = countryCode.replace(/[^\d+]/g, '');
  const prefix = cleanCode.startsWith('+') ? cleanCode : `+${cleanCode}`;
  const digits = localNumber.replace(/\D/g, '');
  return `${prefix}${digits}`;
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDocNumber(docType: 'quote' | 'invoice'): string {
  const prefix = docType === 'invoice' ? 'FAC' : 'COT';
  const stamp = getLocalTodayISO().replace(/-/g, '').slice(2);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${stamp}-${rand}`;
}
