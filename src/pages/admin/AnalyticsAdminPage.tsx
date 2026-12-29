// Fecha y hora: 2026-12-29 08:56:07-04:00
import { useEffect, useState } from 'react';
import { Eye, Heart, Loader2, Monitor, RefreshCw, Smartphone, Tablet, Users } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { analyticsService, type AnalyticsSummary } from '@/services/analytics.service';

function formatCaracasDate(iso: string) {
  return new Intl.DateTimeFormat('es-VE', {
    timeZone: 'America/Caracas',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export default function AnalyticsAdminPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await analyticsService.getSummary();
      setSummary(data);
    } catch (err) {
      toast({
        kind: 'error',
        title: 'Error al cargar analítica',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <AdminLayout>
      <SeoHead title="Analítica | Admin" description="Métricas de visitas y favoritos del sitio web" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-olive-900">Analítica del Sitio</h1>
            <p className="text-sm text-muted-foreground">
              Visitas recientes, dispositivos, páginas vistas y usuarios que marcaron favoritos.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
        </div>

        {loading || !summary ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                    Visitas Totales <Eye className="h-4 w-4 text-gold-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-olive-900">{summary.totalVisits}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                    Visitantes Únicos <Users className="h-4 w-4 text-gold-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-olive-900">{summary.uniqueVisitors}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                    Favoritos (Corazón) <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-olive-900">{summary.totalFavorites}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    Por Dispositivo
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="outline" className="gap-1">
                    <Monitor className="h-3 w-3" /> {summary.byDevice.desktop ?? 0}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Smartphone className="h-3 w-3" /> {summary.byDevice.mobile ?? 0}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Tablet className="h-3 w-3" /> {summary.byDevice.tablet ?? 0}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Páginas más visitadas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {Object.entries(summary.byPath).length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sin visitas registradas aún.</p>
                  ) : (
                    Object.entries(summary.byPath)
                      .sort((a, b) => b[1] - a[1])
                      .map(([path, count]) => (
                        <div
                          key={path}
                          className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-2 text-sm"
                        >
                          <span className="font-mono text-xs text-olive-900">{path}</span>
                          <Badge variant="olive">{count} visitas</Badge>
                        </div>
                      ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Quiénes agregaron a Favoritos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-72 overflow-y-auto">
                  {summary.favorites.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nadie ha marcado favorito aún.</p>
                  ) : (
                    summary.favorites.map((fav) => (
                      <div
                        key={fav.id}
                        className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
                          <span className="font-mono text-olive-900">
                            {fav.visitor_id.slice(0, 12)}…
                          </span>
                          <Badge variant="outline">{fav.device_type ?? 'desktop'}</Badge>
                        </div>
                        <span className="text-muted-foreground">{formatCaracasDate(fav.updated_at)}</span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Visitas Recientes</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                {summary.recentVisits.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Sin visitas recientes.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-2 pr-3">Fecha (UTC-4)</th>
                        <th className="py-2 pr-3">Visitante</th>
                        <th className="py-2 pr-3">Ruta</th>
                        <th className="py-2 pr-3">Dispositivo</th>
                        <th className="py-2">Idioma</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.recentVisits.map((v) => (
                        <tr key={v.id} className="border-b border-border/40">
                          <td className="py-2 pr-3 whitespace-nowrap">{formatCaracasDate(v.created_at)}</td>
                          <td className="py-2 pr-3 font-mono">{v.visitor_id.slice(0, 10)}…</td>
                          <td className="py-2 pr-3 font-mono">{v.path}</td>
                          <td className="py-2 pr-3 capitalize">{v.device_type}</td>
                          <td className="py-2">{v.language ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
