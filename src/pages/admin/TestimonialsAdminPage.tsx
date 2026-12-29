// Fecha y hora: 2026-12-29 08:04:12-04:00
import { useEffect, useState } from 'react';
import { Check, Loader2, Star, Trash2, X } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { testimonialsService } from '@/services/testimonials.service';
import type { Testimonial } from '@/types/domain';

export default function TestimonialsAdminPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await testimonialsService.listAll();
      setItems(data);
    } catch (err) {
      toast({
        kind: 'error',
        title: 'Error al cargar testimonios',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const toggleApproval = async (item: Testimonial) => {
    setBusyId(item.id);
    try {
      const updated = await testimonialsService.setApproval(item.id, !item.is_approved);
      setItems((prev) => prev.map((t) => (t.id === item.id ? updated : t)));
      toast({
        kind: 'success',
        title: updated.is_approved ? 'Testimonio aprobado' : 'Testimonio ocultado',
      });
    } catch (err) {
      toast({
        kind: 'error',
        title: 'No se pudo actualizar',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (id: string) => {
    setBusyId(id);
    try {
      await testimonialsService.remove(id);
      setItems((prev) => prev.filter((t) => t.id !== id));
      toast({ kind: 'success', title: 'Testimonio eliminado' });
    } catch (err) {
      toast({
        kind: 'error',
        title: 'No se pudo eliminar',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminLayout>
      <SeoHead title="Testimonios | Admin" description="Gestión de testimonios y reseñas de clientes" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-olive-900">Testimonios</h1>
            <p className="text-sm text-muted-foreground">
              Administra las reseñas enviadas por los clientes.
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            Total: {items.length}
          </Badge>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No hay testimonios registrados aún.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <p className="font-semibold text-olive-900">{item.client_name}</p>
                        {item.created_at ? (
                          <span className="text-xs text-muted-foreground">
                            {new Intl.DateTimeFormat('es-VE', {
                              timeZone: 'America/Caracas',
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            }).format(new Date(item.created_at))}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < item.rating
                                ? 'fill-gold-500 text-gold-500'
                                : 'text-muted-foreground/30'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <Badge variant={item.is_approved ? 'confirmed' : 'pending'}>
                      {item.is_approved ? 'Aprobado' : 'Pendiente'}
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground leading-relaxed">{item.comment}</p>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === item.id}
                      onClick={() => void toggleApproval(item)}
                    >
                      {item.is_approved ? (
                        <>
                          <X className="h-3.5 w-3.5 mr-1" /> Ocultar
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5 mr-1" /> Aprobar
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      disabled={busyId === item.id}
                      onClick={() => void handleRemove(item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
