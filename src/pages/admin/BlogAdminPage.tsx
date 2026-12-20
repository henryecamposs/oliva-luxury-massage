// Fecha y hora: 2026-12-19 16:04:00-04:00
import { useEffect, useState } from 'react';
import { Check, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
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
import { blogService } from '@/services/blog.service';
import { testimonialsService } from '@/services/testimonials.service';
import { slugify } from '@/lib/utils';
import type { BlogPost, Testimonial } from '@/types/domain';

interface PostDraft {
  id?: string;
  title: string;
  excerpt: string;
  content_md: string;
  cover_image_url: string;
  seo_title: string;
  seo_description: string;
  is_published: boolean;
}

const EMPTY_POST: PostDraft = {
  title: '',
  excerpt: '',
  content_md: '## Título de sección\n\nEscribe aquí tu consejo de bienestar...',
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
      excerpt: post.excerpt,
      content_md: post.content_md,
      cover_image_url: post.cover_image_url || '/assets/images/blog-estres.webp',
      seo_title: post.seo_title || '',
      seo_description: post.seo_description || '',
      is_published: post.is_published,
    });
    setPreviewMode(false);
    setEditorOpen(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    await savePost({
      id: draft.id,
      slug: slugify(draft.title),
      title: draft.title.trim(),
      excerpt: draft.excerpt.trim(),
      content_md: draft.content_md,
      cover_image_url: draft.cover_image_url || null,
      seo_title: draft.seo_title.trim() || draft.title.trim(),
      seo_description: draft.seo_description.trim() || draft.excerpt.trim(),
      is_published: draft.is_published,
      published_at: draft.is_published ? new Date().toISOString() : null,
    });
    toast({ kind: 'success', title: draft.id ? 'Artículo actualizado' : 'Artículo guardado' });
    setEditorOpen(false);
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
        description="Gestiona artículos de bienestar y aprueba testimonios."
        path="/admin/blog"
        noindex
      />

      <div className="space-y-5">
        <header>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">
            Blog y Reseñas
          </h1>
          <p className="text-sm text-olive-600">
            Publica consejos SEO y aprueba las opiniones visibles en portada.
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
              label="Portada"
            />
            <div className="space-y-1.5">
              <Label htmlFor="post-title">Título</Label>
              <Input
                id="post-title"
                required
                value={draft.title}
                onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="post-excerpt">Extracto</Label>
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
                <Label>Contenido (Markdown)</Label>
                <button
                  type="button"
                  onClick={() => setPreviewMode((v) => !v)}
                  className="text-xs font-semibold text-gold-700 hover:underline cursor-pointer"
                >
                  {previewMode ? 'Volver a editar' : 'Vista previa'}
                </button>
              </div>
              {previewMode ? (
                <div className="min-h-[160px] rounded-xl border border-gold-500/45 bg-surface p-4">
                  <MarkdownContent content={draft.content_md} />
                </div>
              ) : (
                <Textarea
                  className="min-h-[160px] font-mono text-xs"
                  value={draft.content_md}
                  onChange={(e) => setDraft((p) => ({ ...p, content_md: e.target.value }))}
                />
              )}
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
              <Button type="submit">Guardar Artículo</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
