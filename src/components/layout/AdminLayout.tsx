// Fecha y hora: 2026-12-19 16:04:00-04:00
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  DollarSign,
  ExternalLink,
  Home,
  List,
  LogOut,
  Mail,
  Settings,
  Star,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { isSupabaseConfigured } from '@/config/env';
import { useAppointments } from '@/hooks/useAppointments';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { WhatsAppFloat } from '@/components/shared/WhatsAppFloat';

const BOTTOM_NAV = [
  { label: 'Panel', to: '/admin', icon: Home, exact: true },
  { label: 'Agenda', to: '/admin/agenda', icon: CalendarDays, exact: false },
  { label: 'Servicios', to: '/admin/servicios', icon: List, exact: false },
  { label: 'Finanzas', to: '/admin/finanzas', icon: DollarSign, exact: false },
  { label: 'Ajustes', to: '/admin/ajustes', icon: Settings, exact: false },
];

const SIDEBAR_NAV = [
  ...BOTTOM_NAV.slice(0, 4),
  { label: 'Analítica', to: '/admin/analitica', icon: BarChart3, exact: false },
  { label: 'Suscriptores', to: '/admin/suscriptores', icon: Mail, exact: false },
  { label: 'Testimonios', to: '/admin/testimonios', icon: Star, exact: false },
  { label: 'Blog y Reseñas', to: '/admin/blog', icon: BookOpen, exact: false },
  BOTTOM_NAV[4],
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuthStore();
  const { stats } = useAppointments();

  const isRouteActive = (to: string, exact: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-dvh flex bg-ivory text-olive-900 overflow-x-clip">
      {/* Sidebar Escritorio */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-olive-900 text-ivory border-r border-gold-500/30 z-30 no-print">
        <div className="flex h-20 items-center justify-center border-b border-gold-300/20 px-5">
          <Link to="/admin" className="block">
            <img
              src="/assets/logo-oliva-light.webp"
              alt="Oliva Luxury Massage"
              className="h-12 w-auto object-contain"
            />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Navegación administrativa">
          {SIDEBAR_NAV.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-olive-700 text-gold-200 border border-gold-400/40'
                    : 'text-ivory/80 hover:bg-olive-800 hover:text-ivory'
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
                {item.to === '/admin/agenda' && stats.pendingCount > 0 ? (
                  <span className="ml-auto rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {stats.pendingCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-gold-300/20 p-4">
          <Link
            to="/"
            className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-gold-200 hover:bg-olive-800"
          >
            <ExternalLink className="h-4 w-4" /> Ver sitio público
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-ivory/80 hover:bg-olive-800 hover:text-ivory cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Área de Contenido */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        {/* Header Admin Compacto (matches mockup) */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gold-500/35 bg-ivory/95 px-4 sm:px-6 backdrop-blur-sm no-print">
          <Link to="/admin" className="md:hidden">
            <img
              src="/assets/logo-oliva.webp"
              alt="Oliva Luxury Massage"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <div className="hidden md:flex items-center gap-2.5">
            <Badge variant={isSupabaseConfigured ? 'confirmed' : 'cancelled'} className="text-[11px]">
              {isSupabaseConfigured ? 'Supabase Conectado' : 'Sin configurar'}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <Badge variant="admin" className="px-3 py-1 text-xs">
              Admin
            </Badge>
            <Link
              to="/admin/agenda"
              aria-label={`Ver ${stats.pendingCount} citas pendientes`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-olive-900 hover:bg-cream transition-colors"
            >
              <Bell className="h-5 w-5 stroke-[1.75]" />
              {stats.pendingCount > 0 ? (
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-gold-500 ring-2 ring-ivory" />
              ) : null}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 pt-5 pb-28 sm:px-6 md:py-7 md:pb-10">
          <div className="mx-auto max-w-4xl">{children}</div>
        </main>
      </div>

      {/* WhatsApp FAB móvil como en el mockup Admin */}
      <div className="md:hidden">
        <WhatsAppFloat className="bottom-[72px] right-3 h-11 w-11 shadow-fab" />
      </div>

      {/* Bottom Bar Fija en Móvil */}
      <nav
        aria-label="Navegación admin inferior"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gold-500/45 bg-olive-900 text-ivory/85 shadow-bar safe-bottom md:hidden no-print"
      >
        <div className="grid grid-cols-5 h-16">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                  active ? 'text-gold-400' : 'text-ivory/80 hover:text-gold-300'
                )}
              >
                <Icon className="h-[19px] w-[19px] stroke-[1.75]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
