// Fecha y hora: 2026-12-19 15:59:00-04:00
import { PublicLayout } from '@/components/layout/PublicLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { HairlineHeading, SectionHeading } from '@/components/shared/OliveOrnament';
import { ServiceCard } from '@/components/shared/ServiceCard';
import { Skeleton } from '@/components/ui/primitives';
import { siteConfig } from '@/config/site';
import { useServices } from '@/hooks/useServices';
import { cn } from '@/lib/utils';

export default function ServicesPage() {
  const { filtered, categories, selectedCategory, setCategory, loading } = useServices();

  return (
    <PublicLayout>
      <SeoHead
        title="Catálogo de Masajes | Oliva Luxury Massage"
        description="Explora nuestros masajes de firma: Relajante, Terapéutico y Oliva Luxury. Tarifas claras y reserva directa por WhatsApp."
        path="/masajes"
      />

      <section className="container py-8 md:py-12">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="text-center space-y-2">
            <p className="font-script italic text-2xl text-gold-600">{siteConfig.tagline}</p>
            <h1 className="sr-only">Catálogo de Masajes</h1>
            <SectionHeading title="Catálogo de Masajes" />
            <p className="mx-auto max-w-xl text-sm text-olive-600">
              Todas nuestras sesiones se realizan solo con cita previa en un ambiente privado y
              aromatizado.
            </p>
          </div>

          {categories.length > 2 ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    selectedCategory === cat
                      ? 'border-olive-900 bg-olive-900 text-ivory'
                      : 'border-gold-500/45 bg-surface text-olive-900 hover:bg-cream'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : null}

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[118px] w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          )}

          <div className="pt-6 space-y-5">
            <HairlineHeading title="Incluido en la mayoría de los tratamientos" />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
              {siteConfig.inclusions.map((item) => (
                <div key={item.id} className="luxury-card flex flex-col items-center gap-2 p-4">
                  <img src={item.icon} alt={item.title} className="h-12 w-12 object-contain" />
                  <p className="text-[11px] font-bold uppercase text-olive-900">{item.title}</p>
                  <p className="text-[11px] text-olive-600">{item.subtitle}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
