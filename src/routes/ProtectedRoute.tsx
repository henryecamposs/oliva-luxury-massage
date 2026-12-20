// Fecha y hora: 2026-12-19 16:04:00-04:00
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, initialized, init } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (!initialized) {
      void init();
    }
  }, [initialized, init]);

  if (!initialized) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-ivory text-olive-900">
        <Loader2 className="h-7 w-7 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
