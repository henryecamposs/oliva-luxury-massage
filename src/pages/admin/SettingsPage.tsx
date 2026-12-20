// Fecha y hora: 2026-12-19 23:24:00-04:00
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Database, Download, ExternalLink, Loader2, LogOut, Save, SunMedium } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Switch } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { isSupabaseConfigured } from '@/config/env';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useThemeStore } from '@/store/useThemeStore';
import type { BusinessSettings } from '@/types/domain';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { settings, saving, fetchSettings, updateSettings } = useSettingsStore();
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();
  const { toast } = useToast();

  const [form, setForm] = useState<BusinessSettings>(settings);

  useEffect(() => {
    void fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const setField = <K extends keyof BusinessSettings>(key: K, value: BusinessSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        business_name: form.business_name.trim(),
        tagline: form.tagline.trim(),
        schedule_label: form.schedule_label.trim(),
        schedule_hours: form.schedule_hours.trim(),
        appointment_only_label: form.appointment_only_label.trim(),
        appointment_only_sub: form.appointment_only_sub.trim(),
        payment_methods_label: form.payment_methods_label.trim(),
        phone_primary: form.phone_primary.trim(),
        phone_primary_raw: form.phone_primary.replace(/\D/g, ''),
        phone_secondary: form.phone_secondary.trim(),
        phone_secondary_raw: form.phone_secondary.replace(/\D/g, ''),
        whatsapp_number: form.whatsapp_number.replace(/\D/g, ''),
        email: form.email.trim(),
        address: form.address.trim(),
        tiktok_handle: form.tiktok_handle.trim(),
        tiktok_url: form.tiktok_url.trim(),
        instagram_handle: form.instagram_handle.trim(),
        instagram_url: form.instagram_url.trim(),
        facebook_name: form.facebook_name.trim(),
        facebook_url: form.facebook_url.trim(),
        delete_pin: form.delete_pin.replace(/\D/g, '').slice(0, 6) || '13207',
      });
      toast({
        kind: 'success',
        title: 'Datos del negocio guardados',
        description: 'Los cambios se reflejarán en el pie de página, WhatsApp y facturas.',
      });
    } catch (err) {
      toast({
        kind: 'error',
        title: 'No se pudieron guardar los datos',
        description: err instanceof Error ? err.message : 'Verifica que ejecutaste el script SQL de business_settings.',
      });
    }
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Ajustes | Oliva Admin"
        description="Configuración de conexión, apariencia y datos editables del negocio."
        path="/admin/ajustes"
        noindex
      />

      <div className="space-y-5">
        <header>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">Ajustes</h1>
          <p className="text-sm text-olive-600">
            Modifica los datos públicos del negocio, PIN de seguridad y apariencia.
          </p>
        </header>

        {/* Estado Supabase */}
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
          {user ? (
            <p className="text-xs text-olive-600">
              Administrador activo: <strong className="text-olive-900">{user.email}</strong>
            </p>
          ) : null}
        </section>

        {/* Formulario Editable: Datos del Negocio */}
        <form onSubmit={handleSaveBusiness} className="luxury-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-500/30 pb-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-olive-900">Datos del Negocio</h2>
              <p className="text-xs text-olive-600">
                Se muestran en el sitio web, mensajes de WhatsApp y encabezado de facturas PDF.
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/">
                <ExternalLink className="h-3.5 w-3.5" /> Ver Sitio
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <Label htmlFor="bs-name">Nombre del negocio</Label>
              <Input id="bs-name" value={form.business_name} onChange={(e) => setField('business_name', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-tagline">Eslogan</Label>
              <Input id="bs-tagline" value={form.tagline} onChange={(e) => setField('tagline', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-hours">Horario</Label>
              <Input id="bs-hours" value={form.schedule_hours} onChange={(e) => setField('schedule_hours', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-appt">Modalidad</Label>
              <Input id="bs-appt" value={form.appointment_only_label} onChange={(e) => setField('appointment_only_label', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-phone1">Teléfono principal</Label>
              <Input id="bs-phone1" value={form.phone_primary} onChange={(e) => setField('phone_primary', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-phone2">Teléfono secundario</Label>
              <Input id="bs-phone2" value={form.phone_secondary} onChange={(e) => setField('phone_secondary', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-wa">WhatsApp (con código de país, ej. 17043095428)</Label>
              <Input id="bs-wa" value={form.whatsapp_number} onChange={(e) => setField('whatsapp_number', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-pay">Métodos de pago</Label>
              <Input id="bs-pay" value={form.payment_methods_label} onChange={(e) => setField('payment_methods_label', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-email">Correo comercial</Label>
              <Input id="bs-email" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-address">Dirección (opcional, para facturas)</Label>
              <Input id="bs-address" placeholder="Ej. Charlotte, NC" value={form.address} onChange={(e) => setField('address', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-tt">TikTok</Label>
              <Input id="bs-tt" value={form.tiktok_handle} onChange={(e) => setField('tiktok_handle', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-ig">Instagram</Label>
              <Input id="bs-ig" value={form.instagram_handle} onChange={(e) => setField('instagram_handle', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-fb">Facebook</Label>
              <Input id="bs-fb" value={form.facebook_name} onChange={(e) => setField('facebook_name', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="bs-pin">PIN para eliminar facturas/cotizaciones</Label>
              <Input id="bs-pin" inputMode="numeric" maxLength={6} value={form.delete_pin} onChange={(e) => setField('delete_pin', e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Guardar Datos del Negocio
            </Button>
          </div>
        </form>

        {/* Apariencia y PWA */}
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
                    : 'Instálala en la pantalla de inicio para eliminar la barra del navegador.'}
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
