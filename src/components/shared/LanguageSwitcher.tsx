// Fecha y hora: 2026-12-19 23:22:00-04:00
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

function SpainFlag({ className = 'h-3.5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={cn('rounded-[2px] shrink-0 shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)]', className)} aria-hidden="true">
      <rect width="24" height="16" fill="#C60B1E" />
      <rect y="4" width="24" height="8" fill="#FFC400" />
    </svg>
  );
}

function UsFlag({ className = 'h-3.5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={cn('rounded-[2px] shrink-0 shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)]', className)} aria-hidden="true">
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect y="0" width="24" height="1.23" fill="#B22234" />
      <rect y="2.46" width="24" height="1.23" fill="#B22234" />
      <rect y="4.92" width="24" height="1.23" fill="#B22234" />
      <rect y="7.38" width="24" height="1.23" fill="#B22234" />
      <rect y="9.84" width="24" height="1.23" fill="#B22234" />
      <rect y="12.3" width="24" height="1.23" fill="#B22234" />
      <rect y="14.77" width="24" height="1.23" fill="#B22234" />
      <rect width="10.2" height="8.6" fill="#3C3B6E" />
    </svg>
  );
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguageStore();

  return (
    <div
      role="group"
      aria-label="Selector de idioma / Language selector"
      className="inline-flex items-center rounded-full border border-gold-500/45 bg-cream/90 p-0.5"
    >
      <button
        type="button"
        onClick={() => setLanguage('es')}
        aria-pressed={language === 'es'}
        title="Español"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
          language === 'es'
            ? 'bg-olive-900 text-ivory'
            : 'text-olive-700 hover:text-olive-900'
        )}
      >
        <SpainFlag className={compact ? 'h-3 w-4' : 'h-3.5 w-5'} />
        {!compact ? <span>ES</span> : null}
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        title="English"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
          language === 'en'
            ? 'bg-olive-900 text-ivory'
            : 'text-olive-700 hover:text-olive-900'
        )}
      >
        <UsFlag className={compact ? 'h-3 w-4' : 'h-3.5 w-5'} />
        {!compact ? <span>EN</span> : null}
      </button>
    </div>
  );
}
