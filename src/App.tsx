// Fecha y hora: 2026-12-19 16:04:00-04:00
import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { ToastProvider } from '@/components/ui/toast';
import { AppRouter } from '@/routes/AppRouter';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useThemeStore } from '@/store/useThemeStore';

export function App() {
  const { theme } = useThemeStore();
  const { fetchSettings } = useSettingsStore();

  useEffect(() => {
    document.documentElement.classList.toggle('theme-contrast', theme === 'oliva-contrast');
  }, [theme]);

  useEffect(() => {
    void fetchSettings();
  }, [fetchSettings]);

  return (
    <HelmetProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </HelmetProvider>
  );
}

export default App;
