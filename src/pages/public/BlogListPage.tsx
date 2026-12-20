// Fecha y hora: 2026-12-19 15:59:00-04:00
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { SectionHeading } from '@/components/shared/OliveOrnament';
import { Skeleton } from '@/components/ui/primitives';
import { useBlog } from '@/hooks/useBlog';
import { formatDisplayDate } from '@/lib/utils';
import { useTranslation } from '@/store/useLanguageStore';

export default function BlogListPage() {
  const { posts, loading } = useBlog();
  const { language, t } = useTranslation();

  return (
    <PublicLayout>
      <SeoHead
        title="Blog de Bienestar | Oliva Luxury Massage"
        description="Consejos de bienestar, aromaterapia, piedras calientes y manejo del estrés por las terapeutas de Oliva Luxury Massage."
        path="/blog"
      />

      <section className="container py-8 md:py-12">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="text-center space-y-2">
            <img
              src="/assets/icons/blog.webp"
              alt=""
              className="mx-auto h-14 w-14 object-contain"
            />
            <h1 className="sr-only">Blog de Bienestar</h1>
            <SectionHeading title="Blog de Bienestar" />
            <p className="mx-auto max-w-xl text-sm text-olive-600">
              Guías prácticas y rituales inspirados en la calma para cuidar tu cuerpo cada día.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[320px] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="luxury-card flex flex-col overflow-hidden transition-all duration-200 hover:border-gold-500 hover:shadow-luxury-hover"
                >
                  <Link to={`/blog/${post.slug}`} className="block aspect-video overflow-hidden bg-cream">
                    <img
                      src={post.cover_image_url || '/assets/images/blog-estres.webp'}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-2">
                      {post.published_at ? (
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">
                          {formatDisplayDate(post.published_at.slice(0, 10))}
                        </p>
                      ) : null}
                      <h2 className="font-serif text-xl font-semibold leading-snug text-olive-900">
                        <Link to={`/blog/${post.slug}`} className="hover:text-gold-700 transition-colors">
                          {language === 'en' && post.title_en ? post.title_en : post.title}
                        </Link>
                      </h2>
                      <p className="text-sm leading-relaxed text-olive-600 line-clamp-3">
                        {language === 'en' && post.excerpt_en ? post.excerpt_en : post.excerpt}
                      </p>
                    </div>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:underline"
                    >
                      {t.sections.readArticle} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
