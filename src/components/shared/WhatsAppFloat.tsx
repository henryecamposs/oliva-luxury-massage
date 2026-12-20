// Fecha y hora: 2026-12-19 15:54:00-04:00
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { cn } from '@/lib/utils';

export function WhatsAppFloat({ className }: { className?: string }) {
  const { getGeneralUrl } = useWhatsApp();

  return (
    <a
      href={getGeneralUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Agendar cita por WhatsApp"
      title="Agendar por WhatsApp"
      className={cn(
        'fixed bottom-20 right-4 z-40 flex h-12 w-12 md:bottom-6 md:right-6 md:h-14 md:w-14 items-center justify-center rounded-full bg-gold-500 text-white shadow-fab ring-2 ring-ivory/90 transition-all duration-200 hover:bg-gold-600 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-900 no-print',
        className
      )}
    >
      <WhatsAppGlyph className="h-6 w-6 md:h-7 md:w-7" />
    </a>
  );
}
