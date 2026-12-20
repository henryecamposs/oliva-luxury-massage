// Fecha y hora: 2026-12-19 23:26:00-04:00
import { useEffect, useState } from 'react';
import { Check, EyeOff, Languages, Loader2, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { MarkdownContent } from '@/components/shared/MarkdownContent';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Switch, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { useBlog } from '@/hooks/useBlog';
import { translateTextToEnglish } from '@/i18n/translateService';
import { blogService } from '@/services/blog.service';
import { testimonialsService } from '@/services/testimonials.service';
import { slugify } from '@/lib/utils';
import type { BlogPost, Testimonial } from '@/types/domain';

interface PostDraft {
  id?: string;
  title: string;
  title_en: string;
  excerpt: string;
  excerpt_en: string;
  content_md: string;
  content_md_en: string;
  cover_image_url: string;
  seo_title: string;
  seo_description: string;
  is_published: boolean;
}

const EMPTY_POST: PostDraft = {
  title: '',
  title_en: '',
  excerpt: '',
  excerpt_en: '',
  content_md: '## Título de sección\n\nEscribe aquí tu consejo de bienestar...',
  content_md_en: '',
  cover_image_url: '/assets/images/blog-estres.webp',
  seo_title: '',
  seo_description: '',
  is_published: true,
};

export default function BlogAdminPage() {
  const { posts, savePost, removePost } = useBlog({ includeDrafts: true });
  const { toast } = useToast();

  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<PostDraft>(EMPTY_POST);

  const loadReviews = () => {
    void testimonialsService.listAll().then(setReviews);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleEditPost = (post: BlogPost) => {
    setDraft({
      id: post.id,
      title: post.title,
      title_en: post.title_en || '',
      excerpt: post.excerpt,
      excerpt_en: post.excerpt_en || '',
      content_md: post.content_md,
      content_md_en: post.content_md_en || '',
      cover_image_url: post.cover_image_url || '/assets/images/blog-estres.webp',
      seo_title: post.seo_title || '',
      seo_description: post.seo_description || '',
      is_published: post.is_published,
    });
    setPreviewMode(false);
    setEditorOpen(true);
  };

  const handleAutoTranslate = async () => {
    if (!draft.title.trim()) return;
    setTranslating(true);
    try {
      const [title_en, excerpt_en, content_md_en] = await Promise.all([
        translateTextToEnglish(draft.title),
        translateTextToEnglish(draft.excerpt),
        translateTextToEnglish(draft.content_md),
      ]);
      setDraft((p) => ({ ...p, title_en, excerpt_en, content_md_en }));
      toast({ kind: 'success', title: 'Artículo traducido al inglés' });
    } catch (err) {
      toast({
        kind: 'error',
        title: 'Error en traductor automático',
        description: err instanceof Error ? err.message : 'Puedes escribir la versión EN manualmente.',
      });
    } finally {
      setTranslating(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    setSaving(true);
    try {
      let title_en = draft.title_en.trim();
      let excerpt_en = draft.excerpt_en.trim();
      let content_md_en = draft.content_md_en.trim();

      if (!title_en || !excerpt_en || !content_md_en) {
        try {
          if (!title_en) title_en = await translateTextToEnglish(draft.title);
          if (!excerpt_en) excerpt_en = await translateTextToEnglish(draft.excerpt);
          if (!content_md_en) content_md_en = await translateTextToEnglish(draft.content_md);
        } catch {
          // No bloquear el guardado si la API gratuita falla
        }
      }

      await savePost({
        id: draft.id,
        slug: slugify(draft.title),
        title: draft.title.trim(),
        title_en: title_en || null,
        excerpt: draft.excerpt.trim(),
        excerpt_en: excerpt_en || null,
        content_md: draft.content_md,
        content_md_en: content_md_en || null,
        cover_image_url: draft.cover_image_url || null,
        seo_title: draft.seo_title.trim() || draft.title.trim(),
        seo_description: draft.seo_description.trim() || draft.excerpt.trim(),
        is_published: draft.is_published,
        published_at: draft.is_published ? new Date().toISOString() : null,
      });
      toast({ kind: 'success', title: draft.id ? 'Artículo actualizado' : 'Artículo guardado' });
      setEditorOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const toggleReview = async (rev: Testimonial) => {
    await testimonialsService.setApproval(rev.id, !rev.is_approved);
    loadReviews();
    toast({
      kind: 'success',
      title: rev.is_approved ? 'Reseña ocultada' : 'Reseña publicada',
    });
  };

  const deleteReview = async (id: string) => {
    await testimonialsService.remove(id);
    loadReviews();
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Blog y Reseñas | Oliva Admin"
        description="Gestiona artículos bilingües (ES/EN) y aprueba testimonios."
        path="/admin/blog"
        noindex
      />

      <div className="space-y-5">
        <header>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">
            Blog y Reseñas
          </h1>
          <p className="text-sm text-olive-600">
            Publica consejos SEO en español e inglés (traducción automática) y aprueba opiniones.
          </p>
        </header>

        <Tabs defaultValue="blog">
          <TabsList>
            <TabsTrigger value="blog">Artículos ({posts.length})</TabsTrigger>
            <TabsTrigger value="reviews">Reseñas ({reviews.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="blog" className="space-y-4">
            <div className="flex justify-end">
              <Button
                onClick={() => {
                  setDraft(EMPTY_POST);
                  setPreviewMode(false);
                  setEditorOpen(true);
                }}
              >
                <Plus className="h-4 w-4" /> Nuevo Artículo
              </Button>
            </div>

            <div className="space-y-3">
              {posts.map((post) => (
                <article key={post.id} className="luxury-card flex flex-col sm:flex-row gap-4 p-4">
                  <img
                    src={post.cover_image_url || '/assets/images/blog-estres.webp'}
                    alt={post.title}
                    className="h-24 w-full sm:w-36 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-lg font-semibold text-olive-900">
                        {post.title}
                      </h2>
                      <Badge variant={post.is_published ? 'confirmed' : 'pending'}>
                        {post.is_published ? 'Publicado' : 'Borrador'}
                      </Badge>
                      {post.title_en ? <Badge variant="outline">EN ✓</Badge> : null}
                    </div>
                    <p className="text-xs text-olive-600 line-clamp-2">{post.excerpt}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => handleEditPost(post)}>
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => void removePost(post.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-3">
            {reviews.map((rev) => (
              <article key={rev.id} className="luxury-card p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-olive-900">{rev.client_name}</span>
                    <div className="flex">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                      ))}
                    </div>
                  </div>
                  <Badge variant={rev.is_approved ? 'confirmed' : 'pending'}>
                    {rev.is_approved ? 'Aprobada' : 'Pendiente'}
                  </Badge>
                </div>
                <p className="text-sm text-olive-600">“{rev.comment}”</p>
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    size="sm"
                    variant={rev.is_approved ? 'outline' : 'olive'}
                    onClick={() => void toggleReview(rev)}
                  >
                    {rev.is_approved ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Ocultar
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" /> Aprobar
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-destructive"
                    onClick={() => void deleteReview(rev.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </article>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{draft.id ? 'Editar Artículo' : 'Nuevo Artículo de Blog'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSavePost} className="space-y-4">
            <ImageUploader
              value={draft.cover_image_url}
              onChange={(url) => setDraft((p) => ({ ...p, cover_image_url: url }))}
              onUpload={blogService.uploadCover}
              label="Portada (Supabase Storage)"
            />
            <div className="space-y-1.5">
              <Label htmlFor="post-title">Título (Español)</Label>
              <Input
                id="post-title"
                required
                value={draft.title}
                onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="post-excerpt">Extracto (Español)</Label>
              <Textarea
                id="post-excerpt"
                className="min-h-[68px]"
                required
                value={draft.excerpt}
                onChange={(e) => setDraft((p) => ({ ...p, excerpt: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label>Contenido Markdown (Español)</Label>
                <button
                  type="button"
                  onClick={() => setPreviewMode((v) => !v)}
                  className="text-xs font-semibold text-gold-700 hover:underline cursor-pointer"
                >
                  {previewMode ? 'Volver a editar' : 'Vista previa'}
                </button>
              </div>
              {previewMode ? (
                <div className="min-h-[140px] rounded-xl border border-gold-500/45 bg-surface p-4">
                  <MarkdownContent content={draft.content_md} />
                </div>
              ) : (
                <Textarea
                  className="min-h-[140px] font-mono text-xs"
                  value={draft.content_md}
                  onChange={(e) => setDraft((p) => ({ ...p, content_md: e.target.value }))}
                />
              )}
            </div>

            {/* Versión en Inglés */}
            <div className="space-y-3 rounded-xl border border-gold-500/45 bg-gold-50/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-olive-900">
                  Versión en Inglés (EN)
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={translating}
                  onClick={() => void handleAutoTranslate()}
                >
                  {translating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Languages className="h-3.5 w-3.5 text-gold-700" />
                  )}
                  Traducir a Inglés (Auto)
                </Button>
              </div>
              <div className="space-y-1">
                <Label htmlFor="post-title-en">Title (EN)</Label>
                <Input
                  id="post-title-en"
                  placeholder="Auto-traducido al guardar si queda vacío"
                  value={draft.title_en}
                  onChange={(e) => setDraft((p) => ({ ...p, title_en: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="post-excerpt-en">Excerpt (EN)</Label>
                <Textarea
                  id="post-excerpt-en"
                  className="min-h-[56px]"
                  value={draft.excerpt_en}
                  onChange={(e) => setDraft((p) => ({ ...p, excerpt_en: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="post-md-en">Content Markdown (EN)</Label>
                <Textarea
                  id="post-md-en"
                  className="min-h-[110px] font-mono text-xs"
                  value={draft.content_md_en}
                  onChange={(e) => setDraft((p) => ({ ...p, content_md_en: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-gold-500/35 bg-cream/60 px-3.5 py-2.5">
              <span className="text-sm font-medium text-olive-900">Publicado en el sitio</span>
              <Switch
                checked={draft.is_published}
                onCheckedChange={(v) => setDraft((p) => ({ ...p, is_published: v }))}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditorOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar Artículo'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
