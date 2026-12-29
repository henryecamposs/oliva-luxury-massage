// Fecha y hora: 2026-12-29 08:56:07-04:00
import { supabase } from '@/lib/supabase';

export interface PageVisit {
  id: string;
  visitor_id: string;
  path: string;
  referrer: string | null;
  device_type: 'mobile' | 'tablet' | 'desktop';
  language: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface SiteFavorite {
  id: string;
  visitor_id: string;
  is_favorite: boolean;
  device_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  totalFavorites: number;
  byPath: Record<string, number>;
  byDevice: Record<string, number>;
  recentVisits: PageVisit[];
  favorites: SiteFavorite[];
}

const VISITOR_KEY = 'oliva_visitor_id';
const FAVORITE_KEY = 'oliva_is_favorite';

export function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return `v_anon_${Date.now()}`;
  }
}

export function getLocalFavorite(): boolean {
  try {
    return localStorage.getItem(FAVORITE_KEY) === 'true';
  } catch {
    return false;
  }
}

function detectDevice(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile';
  return 'desktop';
}

export const analyticsService = {
  async trackVisit(path: string): Promise<void> {
    if (!supabase || path.startsWith('/admin')) return;
    try {
      await (supabase as any).from('page_visits').insert({
        visitor_id: getVisitorId(),
        path,
        referrer: typeof document !== 'undefined' ? document.referrer || null : null,
        device_type: detectDevice(),
        language: typeof navigator !== 'undefined' ? navigator.language || null : null,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 250) : null,
      });
    } catch {
      // Silencioso para no afectar la experiencia del visitante
    }
  },

  async toggleFavorite(nextState: boolean): Promise<void> {
    try {
      localStorage.setItem(FAVORITE_KEY, String(nextState));
    } catch {
      // ignore storage errors
    }
    if (!supabase) return;
    const visitor_id = getVisitorId();
    const { error } = await (supabase as any).from('site_favorites').upsert(
      {
        visitor_id,
        is_favorite: nextState,
        device_type: detectDevice(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'visitor_id' },
    );
    if (error) throw error;
  },

  async getSummary(): Promise<AnalyticsSummary> {
    if (!supabase) {
      return {
        totalVisits: 0,
        uniqueVisitors: 0,
        totalFavorites: 0,
        byPath: {},
        byDevice: {},
        recentVisits: [],
        favorites: [],
      };
    }

    const [visitsRes, favsRes] = await Promise.all([
      (supabase as any)
        .from('page_visits')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500),
      (supabase as any)
        .from('site_favorites')
        .select('*')
        .eq('is_favorite', true)
        .order('updated_at', { ascending: false }),
    ]);

    if (visitsRes.error) throw visitsRes.error;
    if (favsRes.error) throw favsRes.error;

    const visits = (visitsRes.data ?? []) as PageVisit[];
    const favorites = (favsRes.data ?? []) as SiteFavorite[];

    const uniqueSet = new Set(visits.map((v) => v.visitor_id));
    const byPath: Record<string, number> = {};
    const byDevice: Record<string, number> = {};

    for (const v of visits) {
      byPath[v.path] = (byPath[v.path] ?? 0) + 1;
      byDevice[v.device_type] = (byDevice[v.device_type] ?? 0) + 1;
    }

    return {
      totalVisits: visits.length,
      uniqueVisitors: uniqueSet.size,
      totalFavorites: favorites.length,
      byPath,
      byDevice,
      recentVisits: visits.slice(0, 50),
      favorites,
    };
  },
};
