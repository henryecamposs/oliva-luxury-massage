// Fecha y hora: 2026-12-19 15:59:00-04:00
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <SeoHead title="Página no encontrada | Oliva Luxury Massage" description="Ruta no encontrada." noindex />
      <div className="container max-w-lg py-20 text-center space-y-4">
        <img
          src="/assets/icons/oliva-loto.webp"
          alt=""
          className="mx-auto h-16 w-16 object-contain opacity-90"
        />
        <h1 className="font-serif text-4xl font-semibold text-olive-900">404</h1>
        <p className="text-sm text-olive-600">
          La página que buscas no existe. Regresa al santuario principal para explorar nuestros
          masajes de firma.
        </p>
        <Button asChild>
          <Link to="/">Volver al Inicio</Link>
        </Button>
      </div>
    </PublicLayout>
  );
}
