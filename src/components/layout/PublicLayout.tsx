// Fecha y hora: 2026-12-19 15:59:00-04:00
import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  Download,
  Heart,
  Home,
  Instagram,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Facebook,
} from 'lucide-react';
import { Dialog, SheetContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { cn } from '@/lib/utils';
import { BookingModal } from '@/components/shared/BookingModal';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { FooterBotanical, WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { TikTokQrCode } from '@/components/shared/TikTokQrCode';
import { WhatsAppFloat } from '@/components/shared/WhatsAppFloat';
import { useToast } from '@/components/ui/toast';
import { analyticsService, getLocalFavorite } from '@/services/analytics.service';
import { useBookingStore } from '@/store/useBookingStore';
import { useTranslation } from '@/store/useLanguageStore';
import { useSettingsStore } from '@/store/useSettingsStore';

const NAV_LINKS = [
  { label: 'Inicio', to: '/', hash: '' },
  { label: 'Masajes', to: '/masajes', hash: '#masajes' },
  { label: 'Quiénes Somos', to: '/', hash: '#quienes-somos' },
  { label: 'Testimonios', to: '/', hash: '#testimonios' },
  { label: 'Blog', to: '/blog', hash: '' },
  { label: 'Preguntas', to: '/', hash: '#preguntas' },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(() => getLocalFavorite());
  const { toast } = useToast();
  const location = useLocation();

  const handleToggleFavorite = async () => {
    const next = !isFavorite;
    setIsFavorite(next);
    try {
      await analyticsService.toggleFavorite(next);
      toast({
        kind: 'success',
        title: next ? '¡Agregado a favoritos!' : 'Quitado de favoritos',
      });
    } catch {
      // Mantiene estado local si falla red
    }
  };
  const navigate = useNavigate();
  const { getGeneralUrl } = useWhatsApp();
  const { openBooking } = useBookingStore();
  const { canInstall, promptInstall } = usePWAInstall();
  const { t } = useTranslation();
  const business = useSettingsStore((s) => s.settings);

  const navItems = [
    { label: t.nav.home, to: '/', hash: '' },
    { label: t.nav.services, to: '/masajes', hash: '#masajes' },
    { label: t.nav.about, to: '/', hash: '#quienes-somos' },
    { label: t.nav.testimonials, to: '/', hash: '#testimonios' },
    { label: t.nav.blog, to: '/blog', hash: '' },
    { label: t.nav.faq, to: '/', hash: '#preguntas' },
  ];

  const handleAnchorNav = (to: string, hash: string) => {
    setMenuOpen(false);
    if (hash) {
      if (location.pathname !== '/') {
        navigate('/');
        window.setTimeout(() => {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(to);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-ivory text-olive-900 overflow-x-clip">
      {/* Header Principal */}
      <header className="sticky top-0 z-40 border-b border-gold-500/45 bg-ivory/95 backdrop-blur-sm no-print">
        {/* Vista Móvil Ultra Compacta */}
        <div className="flex h-16 items-center justify-between px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menú de navegación"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-olive-900 hover:bg-cream cursor-pointer"
          >
            <Menu className="h-6 w-6 stroke-[1.75]" />
          </button>

          <Link to="/" className="flex items-center justify-center" aria-label={business.business_name}>
            <img
              src="/assets/logo-oliva.webp"
              alt={business.business_name}
              width={148}
              height={48}
              className="h-11 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void handleToggleFavorite()}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              title={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-olive-900 hover:bg-cream cursor-pointer"
            >
              <Heart className={cn('h-5 w-5 transition-colors', isFavorite ? 'fill-rose-500 text-rose-500' : 'text-olive-900')} />
            </button>
            <LanguageSwitcher compact />
            <a
              href={getGeneralUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.nav.bookWhatsApp}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-olive-900 hover:bg-cream"
            >
              <WhatsAppGlyph className="h-5 w-5" />
            </a>
          </div>
        </div>

        {/* Vista Escritorio */}
        <div className="container hidden h-[76px] items-center justify-between gap-4 md:flex">
          <Link to="/" className="shrink-0" aria-label={business.business_name}>
            <img
              src="/assets/logo-oliva.webp"
              alt={business.business_name}
              width={176}
              height={58}
              className="h-14 w-auto object-contain"
            />
          </Link>

          <nav aria-label="Navegación principal" className="flex items-center gap-5 lg:gap-6">
            {navItems.map((item) => {
              const isActive =
                !item.hash &&
                (item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to));
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleAnchorNav(item.to, item.hash)}
                  className={cn(
                    'text-[13.5px] font-medium whitespace-nowrap transition-colors hover:text-gold-700 cursor-pointer',
                    isActive ? 'text-olive-900 font-semibold' : 'text-olive-900/85'
                  )}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => void handleToggleFavorite()}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              title={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold-500/30 bg-white/70 text-olive-900 hover:bg-cream transition-colors cursor-pointer"
            >
              <Heart className={cn('h-4 w-4 transition-colors', isFavorite ? 'fill-rose-500 text-rose-500' : 'text-olive-900')} />
            </button>
            <LanguageSwitcher />
            <Button asChild size="default" className="rounded-lg px-5 text-[13.5px] shadow-none">
              <a href={getGeneralUrl()} target="_blank" rel="noopener noreferrer">
                {t.nav.bookWhatsApp}
                <WhatsAppGlyph className="h-4 w-4" />
              </a>
            </Button>
          </nav>
        </div>
      </header>

      {/* Drawer Móvil */}
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="justify-between">
          <div className="space-y-6">
            <img
              src="/assets/logo-oliva.webp"
              alt="Oliva Luxury Massage"
              className="h-12 w-auto object-contain"
            />
            <nav className="flex flex-col gap-1" aria-label="Menú móvil">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleAnchorNav(item.to, item.hash)}
                  className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-semibold text-olive-900 hover:bg-cream cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openBooking();
                }}
                className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-semibold text-gold-700 hover:bg-gold-50 cursor-pointer"
              >
                Agendar Cita Rápida
              </button>
            </nav>
          </div>
          <div className="space-y-2.5 border-t border-gold-500/35 pt-4">
            {canInstall ? (
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => void promptInstall()}
              >
                <Download className="h-4 w-4 text-gold-600" /> Instalar App Oliva Spa
              </Button>
            ) : null}
            <Button asChild variant="olive" className="w-full justify-start">
              <Link to="/admin" onClick={() => setMenuOpen(false)}>
                <ShieldCheck className="h-4 w-4 text-gold-300" /> Panel Administrativo
              </Link>
            </Button>
          </div>
        </SheetContent>
      </Dialog>

      {/* Contenido Principal */}
      <main className="flex-1">{children}</main>

      {/* Footer Elegante Verde Oliva */}
      <footer
        id="contacto"
        className="relative overflow-hidden bg-olive-900 text-ivory pb-20 md:pb-0 no-print"
      >
        <FooterBotanical />
        <FooterBotanical flipped />

        <div className="container relative z-10 py-10 md:py-9">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3 md:items-center text-sm">
            {/* Columna Izquierda: Horario y Cita */}
            <div className="space-y-4 md:border-r md:border-gold-300/25 md:pr-6">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-6 w-6 shrink-0 text-gold-300 stroke-[1.6]" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.08em] uppercase text-ivory">
                    {business.schedule_label}
                  </p>
                  <p className="text-xs text-ivory/80 tabular-nums">{business.schedule_hours}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarCheck className="mt-0.5 h-6 w-6 shrink-0 text-gold-300 stroke-[1.6]" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.08em] uppercase text-ivory">
                    {business.appointment_only_label}
                  </p>
                  <p className="text-xs text-ivory/80">{business.appointment_only_sub}</p>
                </div>
              </div>
            </div>

            {/* Columna Central: QR TikTok */}
            <div className="flex items-center justify-start gap-4 md:justify-center md:border-r md:border-gold-300/25 md:px-6">
              <div className="text-left md:text-right leading-snug">
                <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-gold-200">
                  {t.footer.scanTiktokLine1}
                  <br />
                  {t.footer.scanTiktokLine2}
                  <br />
                  {t.footer.scanTiktokLine3}
                  <br />
                  {t.footer.scanTiktokLine4}
                </p>
              </div>
              <TikTokQrCode />
            </div>

            {/* Columna Derecha: Pagos, Teléfonos y Redes */}
            <div className="space-y-2.5 md:pl-4">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-gold-300">
                {business.payment_methods_label}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-ivory/90">
                <a
                  href={`tel:${business.phone_primary_raw}`}
                  className="inline-flex items-center gap-2 hover:text-gold-200 transition-colors tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-300 shrink-0" />
                  {business.phone_primary}
                </a>
                <a
                  href={business.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-200 transition-colors truncate"
                >
                  <Instagram className="h-3.5 w-3.5 text-gold-300 shrink-0" />
                  <span className="truncate">{business.instagram_handle}</span>
                </a>
                <a
                  href={getGeneralUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-200 transition-colors tabular-nums"
                >
                  <WhatsAppGlyph className="h-3.5 w-3.5 text-gold-300 shrink-0" />
                  {business.phone_secondary}
                </a>
                <a
                  href={business.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-200 transition-colors truncate"
                >
                  <Facebook className="h-3.5 w-3.5 text-gold-300 shrink-0" />
                  <span className="truncate">{business.facebook_name}</span>
                </a>
                <a
                  href={business.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-200 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold-300 shrink-0" />
                  {business.tiktok_handle}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 border-t border-gold-300/20 pt-4 text-[11px] text-ivory/75">
            <span>© 2026 {business.business_name}. {t.footer.rights}</span>
            <Link to="/admin" className="text-gold-200/80 hover:text-gold-200 underline-offset-4 hover:underline">
              {t.footer.adminAccess}
            </Link>
          </div>
        </div>
      </footer>

      {/* Botón Flotante WhatsApp (escritorio; en móvil ya está en header + CTA para no tapar tarjetas) */}
      <WhatsAppFloat className="hidden md:flex" />

      {/* Navegación Inferior Fija en Móvil */}
      <nav
        aria-label="Navegación móvil inferior"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gold-500/45 bg-olive-900 text-ivory/85 shadow-bar safe-bottom md:hidden no-print"
      >
        <div className="grid grid-cols-5 h-16">
          {[
            { label: t.nav.home, icon: Home, active: location.pathname === '/', onClick: () => navigate('/') },
            {
              label: t.nav.services,
              icon: Sparkles,
              active: location.pathname.startsWith('/masajes'),
              onClick: () => navigate('/masajes'),
            },
            {
              label: t.nav.appointments,
              icon: CalendarCheck,
              active: false,
              onClick: () => openBooking(),
            },
            {
              label: t.nav.blog,
              icon: BookOpen,
              active: location.pathname.startsWith('/blog'),
              onClick: () => navigate('/blog'),
            },
            {
              label: t.nav.contact,
              icon: Phone,
              active: false,
              onClick: () => document.querySelector('#contacto')?.scrollIntoView({ behavior: 'smooth' }),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer',
                  item.active ? 'text-gold-400' : 'text-ivory/85 hover:text-gold-300'
                )}
              >
                <Icon className="h-[19px] w-[19px] stroke-[1.75]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modal Global de Reservas */}
      <BookingModal />
    </div>
  );
}
