// Fecha y hora: 2026-12-19 16:04:00-04:00
import { Link } from 'react-router-dom';
import { Check, CheckCheck } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { useAppointments } from '@/hooks/useAppointments';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { formatCurrency, formatDisplayTime, getLocalTodayISO } from '@/lib/utils';
import type { Appointment } from '@/types/domain';

function StatusPill({ status }: { status: Appointment['status'] }) {
  if (status === 'confirmed') return <Badge variant="confirmed">Confirmada</Badge>;
  if (status === 'completed') return <Badge variant="completed">Completada</Badge>;
  if (status === 'cancelled') return <Badge variant="cancelled">Cancelada</Badge>;
  if (status === 'in_progress') return <Badge variant="in_progress">En curso</Badge>;
  return <Badge variant="pending">Pendiente</Badge>;
}

export default function DashboardPage() {
  const { appointments, subscriberCount, stats, loading, updateAppointmentStatus } =
    useAppointments();
  const { getClientReminderUrl } = useWhatsApp();
  const { toast } = useToast();

  const today = getLocalTodayISO();
  const priorityOrder = ['apt-1', 'apt-2', 'apt-3'];
  const todayAppointments = appointments
    .filter((a) => a.appointment_date === today && a.status !== 'cancelled')
    .sort((a, b) => {
      const ia = priorityOrder.indexOf(a.id);
      const ib = priorityOrder.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.appointment_time.localeCompare(b.appointment_time);
    })
    .slice(0, 3);

  const handleQuickStatus = async (apt: Appointment, next: 'confirmed' | 'completed') => {
    await updateAppointmentStatus(apt.id, next);
    toast({
      kind: 'success',
      title: next === 'confirmed' ? 'Cita confirmada' : 'Cita completada',
      description: `${apt.client_name} · ${apt.service_title}`,
    });
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Panel de Administración | Oliva Luxury Massage"
        description="Control diario de citas, ingresos y suscriptores."
        path="/admin"
        noindex
      />

      <div className="space-y-6">
        {/* Encabezado (replica exacta media_1797708124366_9ad8e1d1.jpg) */}
        <header className="space-y-0.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">
            Panel de Administración
          </h1>
          <p className="text-sm text-olive-600">Solo con Cita</p>
        </header>

        {/* 3 KPIs en fila */}
        <section aria-label="Indicadores del día" className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {[
            { label: 'Citas Hoy', value: String(stats.todayCount) },
            { label: 'Ingresos', value: formatCurrency(stats.todayRevenue) },
            { label: 'Suscriptores', value: String(subscriberCount) },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="luxury-card flex flex-col items-center justify-center px-2 py-3.5 sm:py-5 text-center shadow-kpi"
            >
              <span className="text-[11px] sm:text-xs font-medium text-olive-600">{kpi.label}</span>
              <span className="mt-1 font-sans text-xl sm:text-3xl font-bold tracking-tight text-olive-900 tabular-nums">
                {loading ? '—' : kpi.value}
              </span>
            </div>
          ))}
        </section>

        {/* Agenda de Citas Hoy */}
        <section className="space-y-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-olive-900">
                Agenda de Citas Hoy
              </h2>
              <p className="text-xs text-olive-600">Control de Reservas</p>
            </div>
            <Link
              to="/admin/agenda"
              className="text-xs font-semibold text-gold-700 hover:underline whitespace-nowrap"
            >
              Ver todas →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[88px] rounded-xl" />
              ))}
            </div>
          ) : todayAppointments.length === 0 ? (
            <div className="luxury-card p-6 text-center text-sm text-olive-600">
              No hay citas registradas para hoy.
            </div>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((apt) => (
                <article
                  key={apt.id}
                  className="luxury-card flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[14.5px] font-bold text-olive-900 truncate tabular-nums">
                      {formatDisplayTime(apt.appointment_time)} — {apt.client_name}
                    </p>
                    <p className="text-xs text-olive-600 truncate">{apt.service_title}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <StatusPill status={apt.status} />
                      {apt.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(apt, 'confirmed')}
                          className="inline-flex items-center gap-1 rounded-full border border-olive-700/35 bg-olive-50 px-2.5 py-0.5 text-[11px] font-semibold text-olive-900 hover:bg-olive-100 cursor-pointer"
                        >
                          <Check className="h-3 w-3" /> Confirmar
                        </button>
                      ) : apt.status === 'confirmed' ? (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(apt, 'completed')}
                          className="inline-flex items-center gap-1 rounded-full border border-gold-500/40 bg-gold-50 px-2.5 py-0.5 text-[11px] font-semibold text-olive-900 hover:bg-gold-100 cursor-pointer"
                        >
                          <CheckCheck className="h-3 w-3 text-gold-700" /> Completar
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <a
                    href={getClientReminderUrl(apt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Escribir por WhatsApp a ${apt.client_name}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-500 text-white shadow-sm transition-colors hover:bg-gold-600"
                  >
                    <WhatsAppGlyph className="h-5 w-5" />
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Acciones Rápidas (Tarjetas Verde Oliva Oscuro con Iconos Propietarios) */}
        <section className="space-y-3 pb-4">
          <h2 className="font-serif text-xl font-semibold text-olive-900">Acciones Rápidas</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-1">
            {[
              {
                to: '/admin/servicios',
                title: 'Publicar Servicios y Fotos',
                subtitle: 'Gestión de catálogo y galería',
                icon: '/assets/icons/camara-servicios-light.webp',
              },
              {
                to: '/admin/finanzas',
                title: 'Cotizaciones y Facturación',
                subtitle: 'Efectivo / Zelle • Reportes',
                icon: '/assets/icons/facturacion-light.webp',
              },
              {
                to: '/admin/blog',
                title: 'Gestionar Blog y Reseñas',
                subtitle: 'Artículos y opiniones',
                icon: '/assets/icons/blog-light.webp',
              },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="olive-quick-action flex items-center gap-4 rounded-xl px-4 py-3.5 shadow-sm"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-olive-950/35 p-1.5 ring-1 ring-gold-300/25">
                  <img src={action.icon} alt="" className="h-9 w-9 object-contain" />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-ivory leading-snug">
                    {action.title}
                  </p>
                  <p className="text-xs text-ivory/75">{action.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
