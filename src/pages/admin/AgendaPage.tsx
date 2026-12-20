// Fecha y hora: 2026-12-19 16:04:00-04:00
import { Check, CheckCheck, Trash2, XCircle } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { useAppointments } from '@/hooks/useAppointments';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { cn, formatCurrency, formatDisplayDate, formatDisplayTime } from '@/lib/utils';
import type { Appointment, AppointmentStatus } from '@/types/domain';

const FILTERS: { value: AppointmentStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'confirmed', label: 'Confirmadas' },
  { value: 'completed', label: 'Completadas' },
  { value: 'cancelled', label: 'Canceladas' },
];

export default function AgendaPage() {
  const {
    filtered,
    statusFilter,
    setStatusFilter,
    loading,
    updateAppointmentStatus,
    deleteAppointment,
  } = useAppointments();
  const { getClientReminderUrl } = useWhatsApp();
  const { toast } = useToast();

  const handleStatus = async (apt: Appointment, status: AppointmentStatus, pay?: 'cash' | 'zelle') => {
    await updateAppointmentStatus(apt.id, status, pay);
    toast({
      kind: 'success',
      title: 'Estado actualizado',
      description: `${apt.client_name} ahora está marcada como ${
        status === 'confirmed'
          ? 'Confirmada'
          : status === 'completed'
          ? 'Completada'
          : status === 'cancelled'
          ? 'Cancelada'
          : 'Pendiente'
      }.`,
    });
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Agenda de Citas | Oliva Admin"
        description="Control completo de reservas y confirmaciones por WhatsApp."
        path="/admin/agenda"
        noindex
      />

      <div className="space-y-5">
        <header>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">Agenda</h1>
          <p className="text-sm text-olive-600">Confirma, completa y gestiona cada reserva.</p>
        </header>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                statusFilter === f.value
                  ? 'border-olive-900 bg-olive-900 text-ivory'
                  : 'border-gold-500/45 bg-surface text-olive-900 hover:bg-cream'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-[112px] rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="luxury-card p-8 text-center text-sm text-olive-600">
            No hay citas en este estado.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((apt) => (
              <article key={apt.id} className="luxury-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-olive-900 tabular-nums">
                        {formatDisplayTime(apt.appointment_time)} — {apt.client_name}
                      </span>
                      <Badge
                        variant={
                          apt.status === 'confirmed'
                            ? 'confirmed'
                            : apt.status === 'completed'
                            ? 'completed'
                            : apt.status === 'cancelled'
                            ? 'cancelled'
                            : 'pending'
                        }
                      >
                        {apt.status === 'confirmed'
                          ? 'Confirmada'
                          : apt.status === 'completed'
                          ? 'Completada'
                          : apt.status === 'cancelled'
                          ? 'Cancelada'
                          : 'Pendiente'}
                      </Badge>
                    </div>
                    <p className="text-sm text-olive-600">
                      {apt.service_title} · {apt.duration_minutes} min ·{' '}
                      <strong className="text-olive-900 tabular-nums">
                        {formatCurrency(apt.price)}
                      </strong>
                    </p>
                    <p className="text-xs text-olive-600">
                      {formatDisplayDate(apt.appointment_date)} · Tel: {apt.client_phone}
                      {apt.payment_method !== 'pending'
                        ? ` · Pago: ${apt.payment_method === 'zelle' ? 'Zelle' : 'Efectivo'}`
                        : ''}
                    </p>
                    {apt.notes ? (
                      <p className="text-xs italic text-olive-600">“{apt.notes}”</p>
                    ) : null}
                  </div>
                  <a
                    href={getClientReminderUrl(apt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Contactar a ${apt.client_name} por WhatsApp`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500 text-white hover:bg-gold-600"
                  >
                    <WhatsAppGlyph className="h-5 w-5" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-gold-500/25 pt-3">
                  {apt.status !== 'confirmed' && apt.status !== 'completed' ? (
                    <Button
                      size="sm"
                      variant="olive"
                      onClick={() => void handleStatus(apt, 'confirmed')}
                    >
                      <Check className="h-3.5 w-3.5" /> Confirmar
                    </Button>
                  ) : null}
                  {apt.status !== 'completed' && apt.status !== 'cancelled' ? (
                    <>
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={() => void handleStatus(apt, 'completed', 'cash')}
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Pagó Efectivo
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleStatus(apt, 'completed', 'zelle')}
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Pagó Zelle
                      </Button>
                    </>
                  ) : null}
                  {apt.status !== 'cancelled' && apt.status !== 'completed' ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void handleStatus(apt, 'cancelled')}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancelar
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-destructive hover:text-destructive"
                    onClick={() => void deleteAppointment(apt.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
