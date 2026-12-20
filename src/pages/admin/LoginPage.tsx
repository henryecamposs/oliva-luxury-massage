// Fecha y hora: 2026-12-19 16:04:00-04:00
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { SeoHead } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { isSupabaseConfigured } from '@/config/env';
import { useAuthStore } from '@/store/useAuthStore';

const loginSchema = z.object({
  email: z.string().email('Ingresa un correo válido.'),
  password: z.string().min(6, 'Mínimo 6 caracteres.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn, enterDemoMode, loading } = useAuthStore();
  const [authError, setAuthError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginValues) => {
    setAuthError(null);
    try {
      await signIn(values.email, values.password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    }
  };

  const handleDemo = async () => {
    setAuthError(null);
    await enterDemoMode();
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-ivory px-4 py-10">
      <SeoHead
        title="Acceso Admin | Oliva Luxury Massage"
        description="Panel administrativo privado de Oliva Luxury Massage."
        path="/admin/login"
        noindex
      />

      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <img
            src="/assets/logo-oliva-stacked.webp"
            alt="Oliva Luxury Massage"
            className="mx-auto h-28 w-28 object-contain"
          />
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-semibold text-olive-900">
              Panel de Administración
            </h1>
            <p className="text-xs text-olive-600">
              Solo personal autorizado de Oliva Luxury Massage
            </p>
          </div>
        </div>

        <div className="luxury-card p-6 space-y-5">
          {!isSupabaseConfigured ? (
            <div className="rounded-xl border border-gold-500/50 bg-gold-50 p-3.5 text-xs text-olive-900 space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <Badge variant="admin">Modo Demo</Badge>
                <span>Supabase aún no está configurado en .env</span>
              </div>
              <p className="text-olive-600">
                Puedes explorar y probar todo el panel con datos locales persistidos en tu
                navegador.
              </p>
            </div>
          ) : null}

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Correo electrónico</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@olivaluxurymassage.com"
                {...form.register('email')}
              />
              {form.formState.errors.email ? (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-pass">Contraseña</Label>
              <Input
                id="admin-pass"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...form.register('password')}
              />
              {form.formState.errors.password ? (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              ) : null}
            </div>

            {authError ? <p className="text-xs font-medium text-destructive">{authError}</p> : null}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              Iniciar Sesión
            </Button>
          </form>

          {!isSupabaseConfigured ? (
            <Button
              type="button"
              variant="olive"
              className="w-full"
              disabled={loading}
              onClick={() => void handleDemo()}
            >
              Entrar al Panel (Modo Demo Local)
            </Button>
          ) : null}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  );
}
