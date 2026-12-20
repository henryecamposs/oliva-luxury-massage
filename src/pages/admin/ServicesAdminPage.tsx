// Fecha y hora: 2026-12-19 16:04:00-04:00
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Switch } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { useServices } from '@/hooks/useServices';
import { formatCurrency, slugify } from '@/lib/utils';
import { servicesService } from '@/services/services.service';
import type { Service, ServiceDuration } from '@/types/domain';

interface ServiceDraft {
  id?: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  icon_name: string;
  durations: ServiceDuration[];
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
}

const EMPTY_DRAFT: ServiceDraft = {
  title: '',
  category: 'Masajes de Firma',
  description: '',
  image_url: '/assets/images/service-relajante.webp',
  icon_name: 'olive-branch',
  durations: [
    { minutes: 60, price: 100 },
    { minutes: 90, price: 150 },
  ],
  is_featured: true,
  is_active: true,
  sort_order: 10,
};

export default function ServicesAdminPage() {
  const { services, saveService, deleteService } = useServices({ includeInactive: true });
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<ServiceDraft>(EMPTY_DRAFT);

  const openEdit = (service: Service) => {
    setDraft({
      id: service.id,
      title: service.title,
      category: service.category,
      description: service.description,
      image_url: service.image_url,
      icon_name: service.icon_name,
      durations: service.durations.length ? [...service.durations] : [{ minutes: 60, price: 100 }],
      is_featured: service.is_featured,
      is_active: service.is_active,
      sort_order: service.sort_order,
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    setSaving(true);
    try {
      await saveService({
        id: draft.id,
        slug: slugify(draft.title),
        title: draft.title.trim(),
        category: draft.category.trim() || 'Masajes de Firma',
        description: draft.description.trim(),
        image_url: draft.image_url || '/assets/images/service-relajante.webp',
        icon_name: draft.icon_name,
        durations: draft.durations.filter((d) => d.minutes > 0 && d.price >= 0),
        is_featured: draft.is_featured,
        is_active: draft.is_active,
        sort_order: Number(draft.sort_order) || 10,
      });
      toast({ kind: 'success', title: draft.id ? 'Servicio actualizado' : 'Servicio publicado' });
      setOpen(false);
    } catch (err) {
      toast({
        kind: 'error',
        title: 'Error al guardar',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Servicios y Fotos | Oliva Admin"
        description="Publica y edita servicios con compresión automática a WebP."
        path="/admin/servicios"
        noindex
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">
              Servicios y Fotos
            </h1>
            <p className="text-sm text-olive-600">
              Las imágenes se optimizan automáticamente a WebP desde tu celular.
            </p>
          </div>
          <Button
            onClick={() => {
              setDraft({ ...EMPTY_DRAFT, sort_order: services.length + 1 });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Nuevo Servicio
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {services.map((s) => (
            <article key={s.id} className="luxury-card flex items-center gap-4 p-4">
              <img
                src={s.image_url}
                alt={s.title}
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover ring-2 ring-gold-200 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg font-semibold text-olive-900">{s.title}</h2>
                  {s.is_featured ? <Badge variant="admin">Destacado</Badge> : null}
                  {!s.is_active ? <Badge variant="cancelled">Oculto</Badge> : null}
                </div>
                <p className="text-xs text-olive-600 line-clamp-2">{s.description}</p>
                <p className="text-xs font-semibold text-olive-900 tabular-nums">
                  {s.durations.map((d) => `${d.minutes} min ${formatCurrency(d.price)}`).join(' • ')}
                </p>
              </div>
              <div className="flex shrink-0 flex-col sm:flex-row gap-1.5">
                <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                  <Pencil className="h-3.5 w-3.5" /> Editar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={() => void deleteService(s.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{draft.id ? 'Editar Servicio' : 'Publicar Nuevo Servicio'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <ImageUploader
              value={draft.image_url}
              onChange={(image_url) => setDraft((prev) => ({ ...prev, image_url }))}
              onUpload={servicesService.uploadImage}
              label="Foto (Cámara / Galería)"
              aspectClass="aspect-[16/9]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="srv-title">Nombre</Label>
                <Input
                  id="srv-title"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="srv-cat">Categoría</Label>
                <Input
                  id="srv-cat"
                  value={draft.category}
                  onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="srv-desc">Descripción</Label>
              <Textarea
                id="srv-desc"
                required
                value={draft.description}
                onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Duraciones y Precios</Label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      durations: [...p.durations, { minutes: 90, price: 150 }],
                    }))
                  }
                  className="text-xs font-semibold text-gold-700 hover:underline cursor-pointer"
                >
                  + Añadir opción
                </button>
              </div>
              {draft.durations.map((d, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    type="number"
                    className="col-span-5 h-10"
                    placeholder="Min"
                    value={d.minutes}
                    onChange={(e) => {
                      const next = [...draft.durations];
                      next[idx] = { ...d, minutes: Number(e.target.value) };
                      setDraft((p) => ({ ...p, durations: next }));
                    }}
                  />
                  <Input
                    type="number"
                    className="col-span-5 h-10"
                    placeholder="USD"
                    value={d.price}
                    onChange={(e) => {
                      const next = [...draft.durations];
                      next[idx] = { ...d, price: Number(e.target.value) };
                      setDraft((p) => ({ ...p, durations: next }));
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="col-span-2 text-destructive"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        durations: p.durations.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-lg border border-gold-500/35 bg-cream/60 px-3.5 py-2.5">
              <span className="text-sm font-medium text-olive-900">Mostrar en portada</span>
              <Switch
                checked={draft.is_featured}
                onCheckedChange={(v) => setDraft((p) => ({ ...p, is_featured: v }))}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-gold-500/35 bg-cream/60 px-3.5 py-2.5">
              <span className="text-sm font-medium text-olive-900">Activo en catálogo</span>
              <Switch
                checked={draft.is_active}
                onCheckedChange={(v) => setDraft((p) => ({ ...p, is_active: v }))}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar Servicio'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
