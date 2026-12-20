// Fecha y hora: 2026-12-19 23:22:00-04:00
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { translations, type Language } from '@/i18n/translations';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'es', // Español como idioma predeterminado
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'oliva-language',
    }
  )
);

export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  return {
    language,
    setLanguage,
    t: translations[language],
  };
}
