// Fecha y hora: 2026-12-19 16:04:00-04:00
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import HomePage from '@/pages/public/HomePage';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { analyticsService } from '@/services/analytics.service';

// Code splitting: el cliente público nunca descarga el código del panel administrativo
const ServicesPage = lazy(() => import('@/pages/public/ServicesPage'));
const BlogListPage = lazy(() => import('@/pages/public/BlogListPage'));
const BlogDetailPage = lazy(() => import('@/pages/public/BlogDetailPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));

const LoginPage = lazy(() => import('@/pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/admin/DashboardPage'));
const AgendaPage = lazy(() => import('@/pages/admin/AgendaPage'));
const ServicesAdminPage = lazy(() => import('@/pages/admin/ServicesAdminPage'));
const BillingPage = lazy(() => import('@/pages/admin/BillingPage'));
const BlogAdminPage = lazy(() => import('@/pages/admin/BlogAdminPage'));
const TestimonialsAdminPage = lazy(() => import('@/pages/admin/TestimonialsAdminPage'));
const AnalyticsAdminPage = lazy(() => import('@/pages/admin/AnalyticsAdminPage'));
const SubscribersAdminPage = lazy(() => import('@/pages/admin/SubscribersAdminPage'));
const SettingsPage = lazy(() => import('@/pages/admin/SettingsPage'));

function PageTracker() {
  const location = useLocation();
  useEffect(() => {
    void analyticsService.trackVisit(location.pathname);
  }, [location.pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-ivory text-olive-900">
      <Loader2 className="h-7 w-7 animate-spin text-gold-500" />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <PageTracker />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/masajes" element={<ServicesPage />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />

          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/agenda"
            element={
              <ProtectedRoute>
                <AgendaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/servicios"
            element={
              <ProtectedRoute>
                <ServicesAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/finanzas"
            element={
              <ProtectedRoute>
                <BillingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/blog"
            element={
              <ProtectedRoute>
                <BlogAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/testimonios"
            element={
              <ProtectedRoute>
                <TestimonialsAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analitica"
            element={
              <ProtectedRoute>
                <AnalyticsAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/suscriptores"
            element={
              <ProtectedRoute>
                <SubscribersAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ajustes"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
