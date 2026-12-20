// Fecha y hora: 2026-12-19 15:54:00-04:00
import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Icono vectorial limpio de WhatsApp para botones CTA y accesos rápidos.
 */
export function WhatsAppGlyph({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.6 8.9c.3-.1.6-.1.8.2l.8 1.2c.2.2.1.6-.1.8l-.4.4c-.1.1-.1.3 0 .5a6.2 6.2 0 0 0 2.5 2.4c.2.1.4.1.5 0l.4-.5c.2-.2.5-.3.8-.1l1.3.7c.3.2.4.5.3.8-.2.8-.9 1.3-1.8 1.3-1.6 0-3.5-.9-5-2.4s-2.4-3.3-2.3-4.7c.1-.7.5-1.4 1.2-1.6Z" />
    </svg>
  );
}

/**
 * Pequeña ramita de oliva en trazo dorado fino para encabezados ornamentales.
 */
function OliveSprig({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 56 22"
      fill="none"
      aria-hidden="true"
      className={cn('h-4 w-10 sm:h-5 sm:w-14 shrink-0 text-gold-500', flipped && 'scale-x-[-1]')}
    >
      <path d="M2 11H50" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M18 11C21 5 26 3 31 4C28 8 24 10 18 11Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M18 11C21 17 26 19 31 18C28 14 24 12 18 11Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M31 11C34 5 39 3 44 4C41 8 37 10 31 11Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M31 11C34 17 39 19 44 18C41 14 37 12 31 11Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M44 11C47 8.5 51 8 54 11C51 14 47 13.5 44 11Z" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function SectionHeading({
  title,
  ornament = true,
  className,
}: {
  title: string;
  ornament?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center justify-center gap-2.5 sm:gap-4', className)}>
      <span className="h-px flex-1 max-w-[180px] bg-gradient-to-r from-transparent to-gold-500/60" />
      {ornament ? <OliveSprig /> : null}
      <h2 className="font-serif text-xl sm:text-[26px] font-semibold tracking-[0.06em] text-olive-900 uppercase text-center whitespace-nowrap">
        {title}
      </h2>
      {ornament ? <OliveSprig flipped /> : null}
      <span className="h-px flex-1 max-w-[180px] bg-gradient-to-l from-transparent to-gold-500/60" />
    </div>
  );
}

export function HairlineHeading({ title, className }: { title: string; className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-4', className)}>
      <span className="h-px flex-1 bg-gold-500/45" />
      <h3 className="font-sans text-xs sm:text-[13px] font-semibold tracking-[0.12em] uppercase text-olive-900 text-center">
        {title}
      </h3>
      <span className="h-px flex-1 bg-gold-500/45" />
    </div>
  );
}

/**
 * Onda curva dorada que separa el Hero del catálogo Masajes de Firma (replica exacta del mockup).
 */
export function HeroGoldWave({ className }: { className?: string }) {
  const gradId = `oliva-gold-wave-${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('block w-full h-12 sm:h-16 md:h-[90px] pointer-events-none select-none', className)}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D7B463" />
          <stop offset="32%" stopColor="#BA8E36" />
          <stop offset="65%" stopColor="#E7CE8A" />
          <stop offset="100%" stopColor="#B0842D" />
        </linearGradient>
      </defs>
      {/* Banda metálica dorada prominente fiel al mockup */}
      <path
        d="M0,16 C310,96 640,98 960,54 C1180,24 1330,28 1440,58 L1440,120 L0,120 Z"
        fill={`url(#${gradId})`}
      />
      {/* Curva marfil inferior */}
      <path
        d="M0,48 C310,118 650,118 965,78 C1185,50 1335,54 1440,92 L1440,120 L0,120 Z"
        fill="#FBF6EB"
      />
    </svg>
  );
}

/**
 * Rama botánica dorada sutil para las esquinas del footer verde oliva oscuro.
 */
export function FooterBotanical({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 160 180"
      fill="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none select-none absolute bottom-0 h-36 w-32 sm:h-44 sm:w-40 text-gold-300/35',
        flipped ? 'right-0 scale-x-[-1]' : 'left-0'
      )}
    >
      <path d="M18 180C32 128 54 78 96 28" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M36 142C18 130 10 112 12 96C28 106 38 122 36 142Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M46 118C68 112 86 102 96 86C74 88 56 98 46 118Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M62 84C42 74 32 58 34 40C52 50 62 66 62 84Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M74 62C96 58 114 48 124 30C102 34 84 44 74 62Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M90 36C80 22 80 10 88 2C98 14 100 26 90 36Z" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="52" cy="134" r="6" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="72" cy="96" r="5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M88 180C104 148 118 122 146 98" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M108 144C96 130 96 114 104 104C114 116 116 130 108 144Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M122 122C136 120 148 112 154 100C138 102 128 110 122 122Z" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
