// Fecha y hora: 2026-12-19 22:25:00-04:00
import { Link, useNavigate } from 'react-router-dom';
import { Database, Download, ExternalLink, LogOut, SunMedium } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/primitives';
import { isSupabaseConfigured } from '@/config/env';
import { siteConfig } from '@/config/site';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  return (
    <AdminLayout>
      <SeoHead
        title="Ajustes | Oliva Admin"
        description="Configuración de conexión, tema e instalación PWA."
        path="/admin/ajustes"
        noindex
      />

      <div className="space-y-5">
        <header>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">Ajustes</h1>
          <p className="text-sm text-olive-600">Sesión actual, apariencia y estado de Supabase.</p>
        </header>

        <section className="luxury-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-gold-600" />
              <h2 className="font-serif text-lg font-semibold text-olive-900">
                Conexión Supabase
              </h2>
            </div>
            <Badge variant={isSupabaseConfigured ? 'confirmed' : 'cancelled'}>
              {isSupabaseConfigured ? 'Conectado' : 'Sin configurar'}
            </Badge>
          </div>
          <p className="text-sm text-olive-600">
            Base de datos PostgreSQL, autenticación Auth y almacenamiento de imágenes en Supabase
            Storage (`service-images`, `blog-images`).
          </p>
          {user ? (
            <p className="text-xs text-olive-600">
              Administrador activo: <strong className="text-olive-900">{user.email}</strong>
            </p>
          ) : null}
        </section>

        <section className="luxury-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <SunMedium className="h-5 w-5 text-gold-600" />
              <div>
                <p className="text-sm font-semibold text-olive-900">Modo de alto contraste</p>
                <p className="text-xs text-olive-600">
                  Tema actual: {theme === 'oliva-contrast' ? 'Alto Contraste' : 'Oliva Luxury'}
                </p>
              </div>
            </div>
            <Switch checked={theme === 'oliva-contrast'} onCheckedChange={toggleTheme} />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-gold-500/25 pt-4">
            <div className="flex items-center gap-2.5">
              <Download className="h-5 w-5 text-gold-600" />
              <div>
                <p className="text-sm font-semibold text-olive-900">App Instalable (PWA)</p>
                <p className="text-xs text-olive-600">
                  {isInstalled
                    ? 'La app ya está instalada en este dispositivo.'
                    : 'Instálala en la pantalla de inicio para acceso rápido.'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={!canInstall}
              onClick={() => void promptInstall()}
            >
              {isInstalled ? 'Instalada' : canInstall ? 'Instalar' : 'Listo para móvil'}
            </Button>
          </div>
        </section>

        <section className="luxury-card p-5 space-y-2 text-sm">
          <h2 className="font-serif text-lg font-semibold text-olive-900">Datos del Negocio</h2>
          <p>
            <strong>Horario:</strong> {siteConfig.scheduleHours} ({siteConfig.appointmentOnlyLabel})
          </p>
          <p>
            <strong>Teléfonos:</strong> {siteConfig.phones.primary} / {siteConfig.phones.secondary}
          </p>
          <p>
            <strong>Pagos:</strong> {siteConfig.paymentMethodsLabel}
          </p>
          <p>
            <strong>Redes:</strong> TikTok {siteConfig.social.tiktokHandle} · IG{' '}
            {siteConfig.social.instagramHandle} · FB {siteConfig.social.facebookName}
          </p>
          <div className="pt-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/">
                <ExternalLink className="h-3.5 w-3.5" /> Abrir Sitio Público
              </Link>
            </Button>
          </div>
        </section>

        <div>
          <Button
            variant="destructive"
            onClick={async () => {
              await signOut();
              navigate('/admin/login');
            }}
          >
            <LogOut className="h-4 w-4" /> Cerrar Sesión
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
