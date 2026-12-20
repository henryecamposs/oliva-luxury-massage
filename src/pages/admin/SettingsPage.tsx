// Fecha y hora: 2026-12-19 16:04:00-04:00
import { Link, useNavigate } from 'react-router-dom';
import { Database, Download, ExternalLink, LogOut, RotateCcw, SunMedium } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { isSupabaseConfigured } from '@/config/env';
import { siteConfig } from '@/config/site';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { resetDemoDb } from '@/lib/demoStore';
import { useAdminStore } from '@/store/useAdminStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useServicesStore } from '@/store/useServicesStore';
import { useThemeStore } from '@/store/useThemeStore';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();
  const { fetchDashboard } = useAdminStore();
  const { fetchAll } = useServicesStore();
  const { toast } = useToast();

  const handleResetDemo = () => {
    resetDemoDb();
    void fetchDashboard();
    void fetchAll();
    toast({
      kind: 'success',
      title: 'Datos demo restaurados',
      description: 'Se recargaron las 10 citas de ejemplo ($1,240) y el catálogo inicial.',
    });
  };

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
          <p className="text-sm text-olive-600">Sesión actual, apariencia y estado de datos.</p>
        </header>

        <section className="luxury-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-gold-600" />
              <h2 className="font-serif text-lg font-semibold text-olive-900">
                Conexión de Datos
              </h2>
            </div>
            <Badge variant={isSupabaseConfigured ? 'confirmed' : 'admin'}>
              {isSupabaseConfigured ? 'Supabase Activo' : 'Modo Demo Local'}
            </Badge>
          </div>
          <p className="text-sm text-olive-600">
            {isSupabaseConfigured
              ? 'Tu aplicación está conectada en tiempo real a PostgreSQL, Auth y Storage en Supabase.'
              : 'Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para activar persistencia en la nube, Auth real y Storage.'}
          </p>
          {user ? (
            <p className="text-xs text-olive-600">
              Sesión activa: <strong className="text-olive-900">{user.email}</strong>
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

        <div className="flex flex-wrap gap-3">
          {!isSupabaseConfigured ? (
            <Button variant="outline" onClick={handleResetDemo}>
              <RotateCcw className="h-4 w-4" /> Restaurar Datos Demo
            </Button>
          ) : null}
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
