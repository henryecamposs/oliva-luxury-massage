// Fecha y hora: 2026-12-19 15:59:00-04:00
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { MarkdownContent } from '@/components/shared/MarkdownContent';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/primitives';
import { env } from '@/config/env';
import { siteConfig } from '@/config/site';
import { blogService } from '@/services/blog.service';
import { useBookingStore } from '@/store/useBookingStore';
import { useTranslation } from '@/store/useLanguageStore';
import { formatDisplayDate } from '@/lib/utils';
import type { BlogPost } from '@/types/domain';

export default function BlogDetailPage() {
  const { slug = '' } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const { openBooking } = useBookingStore();
  const { language, t } = useTranslation();

  useEffect(() => {
    let active = true;
    setLoading(true);
    blogService
      .getBySlug(slug)
      .then((found) => {
        if (active) setPost(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="container max-w-3xl py-12 space-y-5">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="h-40 w-full" />
        </div>
      </PublicLayout>
    );
  }

  if (!post) {
    return (
      <PublicLayout>
        <SeoHead title="Artículo no encontrado | Oliva Luxury Massage" description="Este artículo no está disponible." noindex />
        <div className="container max-w-xl py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl font-semibold text-olive-900">Artículo no encontrado</h1>
          <p className="text-sm text-olive-600">El artículo que buscas pudo haber sido movido o despublicado.</p>
          <Button asChild>
            <Link to="/blog">Volver al Blog</Link>
          </Button>
        </div>
      </PublicLayout>
    );
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    image: post.cover_image_url ? `${env.siteUrl}${post.cover_image_url}` : undefined,
    datePublished: post.published_at || post.created_at,
    author: {
      '@type': 'Organization',
      name: siteConfig.name,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
    },
  };

  return (
    <PublicLayout>
      <SeoHead
        title={post.seo_title || `${post.title} | ${siteConfig.name}`}
        description={post.seo_description || post.excerpt}
        path={`/blog/${post.slug}`}
        image={post.cover_image_url || '/assets/images/blog-estres.webp'}
        type="article"
        jsonLd={jsonLd}
      />

      <article className="container max-w-3xl py-8 md:py-12 space-y-6">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> {t.sections.backToBlog}
        </Link>

        <header className="space-y-3">
          {post.published_at ? (
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
              {formatDisplayDate(post.published_at.slice(0, 10))}
            </p>
          ) : null}
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-olive-900">
            {language === 'en' && post.title_en ? post.title_en : post.title}
          </h1>
          <p className="text-base text-olive-600 leading-relaxed">
            {language === 'en' && post.excerpt_en ? post.excerpt_en : post.excerpt}
          </p>
        </header>

        {post.cover_image_url ? (
          <div className="overflow-hidden rounded-xl border border-gold-500/40 aspect-video shadow-luxury">
            <img
              src={post.cover_image_url}
              alt={language === 'en' && post.title_en ? post.title_en : post.title}
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}

        <div className="luxury-card p-6 sm:p-8">
          <MarkdownContent
            content={language === 'en' && post.content_md_en ? post.content_md_en : post.content_md}
          />
        </div>

        <div className="luxury-card flex flex-col sm:flex-row items-center justify-between gap-4 bg-cream p-6">
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-serif text-xl font-semibold text-olive-900">{t.blogCta.title}</p>
            <p className="text-sm text-olive-600">{t.blogCta.subtitle}</p>
          </div>
          <Button onClick={() => openBooking()}>{t.blogCta.button}</Button>
        </div>
      </article>
    </PublicLayout>
  );
}
