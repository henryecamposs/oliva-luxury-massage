// Fecha y hora: 2026-12-19 15:54:00-04:00
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { siteConfig } from '@/config/site';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import {
  cn,
  COUNTRY_CODES,
  formatCurrency,
  formatDisplayDate,
  formatDisplayTime,
  formatPhoneWithCountryCode,
  getLocalTodayISO,
} from '@/lib/utils';
import { appointmentsService } from '@/services/appointments.service';
import { useAdminStore } from '@/store/useAdminStore';
import { useBookingStore } from '@/store/useBookingStore';
import { useServicesStore } from '@/store/useServicesStore';
import type { Appointment } from '@/types/domain';
import { WhatsAppGlyph } from '@/components/shared/OliveOrnament';

const bookingSchema = z.object({
  service_id: z.string().min(1, 'Selecciona un masaje.'),
  duration_index: z.number().int().min(0),
  appointment_date: z.string().min(8, 'Elige una fecha válida.'),
  appointment_time: z.string().min(4, 'Elige un horario.'),
  client_name: z.string().min(2, 'Ingresa tu nombre completo.'),
  country_code: z.string().min(2, 'Código de país requerido.'),
  client_phone: z.string().min(7, 'Ingresa tu número local sin el código de país (mín. 7 dígitos).'),
  client_email: z.string().email('Correo inválido.').optional().or(z.literal('')),
  notes: z.string().max(300, 'Máximo 300 caracteres.').optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export function BookingModal() {
  const { isOpen, service, selectedDurationIndex, closeBooking, setDurationIndex } =
    useBookingStore();
  const { services, fetchPublic } = useServicesStore();
  const { fetchDashboard } = useAdminStore();
  const { getAppointmentUrl } = useWhatsApp();
  const { toast } = useToast();

  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      service_id: '',
      duration_index: 0,
      appointment_date: getLocalTodayISO(),
      appointment_time: '11:00',
      client_name: '',
      country_code: '+1',
      client_phone: '',
      client_email: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (isOpen && services.length === 0) {
      void fetchPublic();
    }
  }, [isOpen, services.length, fetchPublic]);

  useEffect(() => {
    if (!isOpen) return;
    setConfirmedApt(null);
    const chosen = service ?? services[0];
    if (chosen) {
      const safeIndex = Math.min(selectedDurationIndex, Math.max(0, chosen.durations.length - 1));
      form.reset({
        service_id: chosen.id,
        duration_index: safeIndex,
        appointment_date: getLocalTodayISO(),
        appointment_time: '11:00',
        client_name: '',
        country_code: '+1',
        client_phone: '',
        client_email: '',
        notes: '',
      });
    }
  }, [isOpen, service, services, selectedDurationIndex, form]);

  const activeServiceId = form.watch('service_id');
  const activeDurationIdx = form.watch('duration_index');
  const activeService = services.find((s) => s.id === activeServiceId) ?? service ?? services[0];
  const activeDuration = activeService?.durations[activeDurationIdx] ?? activeService?.durations[0];

  const onSubmit = async (values: BookingFormValues) => {
    if (!activeService || !activeDuration) return;
    setSubmitting(true);
    try {
      const fullPhone = formatPhoneWithCountryCode(values.country_code, values.client_phone);
      const created = await appointmentsService.create({
        service_id: activeService.id,
        service_title: activeService.title,
        duration_minutes: activeDuration.minutes,
        price: activeDuration.price,
        appointment_date: values.appointment_date,
        appointment_time: values.appointment_time,
        client_name: values.client_name,
        client_phone: fullPhone,
        client_email: values.client_email,
        notes: values.notes,
      });
      setConfirmedApt(created);
      void fetchDashboard();
      toast({
        kind: 'success',
        title: 'Solicitud registrada',
        description: 'Completa la confirmación enviando el mensaje por WhatsApp.',
      });
      const waUrl = getAppointmentUrl(created);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast({
        kind: 'error',
        title: 'No se pudo registrar la cita',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => (!open ? closeBooking() : undefined)}>
      <DialogContent className="max-w-lg">
        {confirmedApt ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive-100 text-olive-900">
              <CheckCircle2 className="h-8 w-8 text-olive-700" />
            </div>
            <DialogHeader className="text-center pr-0">
              <DialogTitle className="text-center">¡Tu solicitud está lista!</DialogTitle>
              <DialogDescription className="text-center">
                Registramos tu cita para{' '}
                <strong className="text-olive-900">{confirmedApt.service_title}</strong>.
                Confírmala por WhatsApp para reservar tu espacio.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-xl border border-gold-500/45 bg-surface p-4 text-left text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-olive-600">Duración y precio</span>
                <span className="font-semibold tabular-nums">
                  {confirmedApt.duration_minutes} min · {formatCurrency(confirmedApt.price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-olive-600">Fecha</span>
                <span className="font-semibold">{formatDisplayDate(confirmedApt.appointment_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-olive-600">Hora</span>
                <span className="font-semibold tabular-nums">
                  {formatDisplayTime(confirmedApt.appointment_time)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-olive-600">Pago en spa</span>
                <span className="font-semibold">{siteConfig.paymentMethodsLabel}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Button asChild className="flex-1">
                <a href={getAppointmentUrl(confirmedApt)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppGlyph className="h-4 w-4" />
                  Confirmar por WhatsApp
                </a>
              </Button>
              <Button variant="outline" onClick={closeBooking}>
                Cerrar
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Agendar tu Cita</DialogTitle>
              <DialogDescription>
                Atención solo con cita · {siteConfig.scheduleHours}. Al enviar, confirmamos por
                WhatsApp.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="booking-service">Tratamiento</Label>
                <select
                  id="booking-service"
                  {...form.register('service_id', {
                    onChange: () => {
                      form.setValue('duration_index', 0);
                      setDurationIndex(0);
                    },
                  })}
                  className="flex h-11 w-full rounded-lg border border-gold-500/45 bg-white px-3 text-sm font-medium text-olive-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              {activeService ? (
                <div className="space-y-1.5">
                  <Label>Duración y tarifa</Label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {activeService.durations.map((d, idx) => {
                      const active = idx === activeDurationIdx;
                      return (
                        <button
                          key={`${d.minutes}-${d.price}`}
                          type="button"
                          onClick={() => {
                            form.setValue('duration_index', idx);
                            setDurationIndex(idx);
                          }}
                          className={cn(
                            'flex flex-col items-center rounded-xl border px-3 py-2.5 transition-colors cursor-pointer tabular-nums',
                            active
                              ? 'border-gold-600 bg-olive-900 text-ivory'
                              : 'border-gold-500/45 bg-white text-olive-900 hover:bg-cream'
                          )}
                        >
                          <span className="text-xs opacity-85">{d.minutes} min</span>
                          <span className="text-base font-bold">{formatCurrency(d.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="booking-date" className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-gold-600" /> Fecha
                  </Label>
                  <Input
                    id="booking-date"
                    type="date"
                    min={getLocalTodayISO()}
                    {...form.register('appointment_date')}
                  />
                  {form.formState.errors.appointment_date ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.appointment_date.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="booking-time" className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-gold-600" /> Hora
                  </Label>
                  <select
                    id="booking-time"
                    {...form.register('appointment_time')}
                    className="flex h-11 w-full rounded-lg border border-gold-500/45 bg-white px-3 text-sm tabular-nums text-olive-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                  >
                    {siteConfig.timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {formatDisplayTime(slot)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="booking-name">Tu nombre</Label>
                  <Input
                    id="booking-name"
                    placeholder="Ej. María González"
                    {...form.register('client_name')}
                  />
                  {form.formState.errors.client_name ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.client_name.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="booking-phone">WhatsApp / Teléfono (con código de país)</Label>
                  <div className="flex gap-1.5">
                    <select
                      aria-label="Código de país"
                      {...form.register('country_code')}
                      className="h-11 w-[108px] shrink-0 rounded-lg border border-gold-500/45 bg-white px-2 text-xs font-semibold text-olive-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <Input
                      id="booking-phone"
                      type="tel"
                      placeholder="7043095428"
                      {...form.register('client_phone')}
                    />
                  </div>
                  <p className="text-[11px] text-olive-600">
                    Recomendamos guardar tus datos completos y código de país para confirmar por WhatsApp.
                  </p>
                  {form.formState.errors.client_phone ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.client_phone.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="booking-email">Correo electrónico (recomendado para recordatorios)</Label>
                <Input
                  id="booking-email"
                  type="email"
                  placeholder="tu@correo.com"
                  {...form.register('client_email')}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="booking-notes">Notas o zona de enfoque (opcional)</Label>
                <Textarea
                  id="booking-notes"
                  className="min-h-[72px]"
                  placeholder="Ej. Presión suave en espalda baja, preferencia de aroma..."
                  {...form.register('notes')}
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-3 pt-1">
                <span className="text-xs text-olive-600 text-center sm:text-left">
                  Pago en spa: <strong className="text-olive-900">Efectivo • Zelle</strong>
                </span>
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <WhatsAppGlyph className="h-4 w-4" />
                  )}
                  Reservar y Abrir WhatsApp
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
