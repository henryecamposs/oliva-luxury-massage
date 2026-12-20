// Fecha y hora: 2026-12-19 15:59:00-04:00
import { ArrowRight, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { useBookingStore } from '@/store/useBookingStore';
import { useTranslation } from '@/store/useLanguageStore';
import type { Service } from '@/types/domain';

function BadgeGlyph({ iconName }: { iconName: string }) {
  if (iconName === 'oliva-loto') {
    return (
      <img
        src="/assets/icons/oliva-loto.webp"
        alt=""
        width={20}
        height={20}
        className="h-5 w-5 object-contain brightness-0 invert opacity-95"
      />
    );
  }
  return <Leaf className="h-4 w-4 text-ivory stroke-[1.8]" />;
}

export function ServiceCard({ service }: { service: Service }) {
  const { openBooking } = useBookingStore();
  const { language, t } = useTranslation();
  const displayTitle = language === 'en' && service.title_en ? service.title_en : service.title;
  const displayDesc =
    language === 'en' && service.description_en ? service.description_en : service.description;

  return (
    <article className="luxury-card group relative transition-all duration-200 hover:border-gold-500 hover:shadow-luxury-hover">
      {/* Diseño Móvil (replica exacta media_1797708124366_9ad8e1d1.jpg) */}
      <div className="flex items-center gap-3.5 p-3.5 md:hidden">
        <div className="relative h-[86px] w-[86px] shrink-0">
          <img
            src={service.image_url}
            alt={displayTitle}
            decoding="async"
            width={86}
            height={86}
            className="h-full w-full rounded-full object-cover ring-2 ring-gold-200 bg-cream"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-[16px] font-semibold uppercase leading-snug tracking-wide text-olive-900">
              {displayTitle}
            </h3>
            <img
              src="/assets/icons/oliva-loto.webp"
              alt=""
              className="h-6 w-6 shrink-0 object-contain opacity-85"
            />
          </div>

          <p className="text-[12.5px] font-medium text-olive-900/90 tabular-nums">
            {service.durations
              .map((d) => `${d.minutes} min | ${formatCurrency(d.price)}`)
              .join('  •  ')}
          </p>

          <div className="flex justify-end pt-0.5">
            <Button
              size="sm"
              className="h-8 rounded-md px-3.5 text-xs font-semibold"
              onClick={() => openBooking(service, 0)}
            >
              {t.service.reserve} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Diseño Escritorio (replica exacta media_1797708124405_1f0432fc.jpg) */}
      <div className="hidden md:flex items-center gap-6 px-6 py-4">
        <div className="relative h-[92px] w-[92px] shrink-0">
          <img
            src={service.image_url}
            alt={displayTitle}
            decoding="async"
            width={92}
            height={92}
            className="h-full w-full rounded-full object-cover ring-2 ring-ivory shadow-sm bg-cream transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0.5 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-olive-900 ring-2 ring-ivory shadow-sm"
          >
            <BadgeGlyph iconName={service.icon_name} />
          </span>
        </div>

        <div className="min-w-0 flex-1 pl-2">
          <h3 className="font-sans text-[17px] font-bold uppercase tracking-[0.04em] text-olive-900">
            {displayTitle}
          </h3>
          <p className="mt-1 max-w-[54ch] text-[13.5px] leading-relaxed text-olive-600">
            {displayDesc}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-6">
          <div className="border-l border-gold-500/40 pl-6 space-y-1 tabular-nums">
            {service.durations.map((d) => (
              <div key={`${d.minutes}-${d.price}`} className="flex items-center justify-between gap-3 text-[14.5px]">
                <span className="text-olive-900/90 font-medium whitespace-nowrap">
                  {d.minutes} min
                </span>
                <span className="text-gold-500/60" aria-hidden="true">
                  |
                </span>
                <span className="font-bold text-olive-900 whitespace-nowrap min-w-[46px] text-right">
                  {formatCurrency(d.price)}
                </span>
              </div>
            ))}
          </div>

          <Button
            className="h-10 min-w-[104px] rounded-md px-5 text-[14px] font-semibold"
            onClick={() => openBooking(service, 0)}
          >
            {t.service.book}
          </Button>
        </div>
      </div>
    </article>
  );
}
