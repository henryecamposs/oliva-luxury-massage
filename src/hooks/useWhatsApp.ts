// Fecha y hora: 2026-12-19 15:50:00-04:00
import { useCallback } from 'react';
import { buildWhatsAppUrl, formatCurrency, formatDisplayDate, formatDisplayTime } from '@/lib/utils';
import type { Appointment, QuoteInvoice, Service } from '@/types/domain';

export function useWhatsApp() {
  const getGeneralUrl = useCallback(
    (customMessage?: string) =>
      buildWhatsAppUrl(
        customMessage ||
          'Hola Oliva Luxury Massage 🌿 Me gustaría agendar una cita. ¿Qué disponibilidad tienen hoy?'
      ),
    []
  );

  const getServiceUrl = useCallback(
    (service: Service, durationMinutes?: number, price?: number) => {
      const chosen =
        durationMinutes && price
          ? `${durationMinutes} min (${formatCurrency(price)})`
          : service.durations.map((d) => `${d.minutes} min (${formatCurrency(d.price)})`).join(' / ');
      return buildWhatsAppUrl(
        `Hola Oliva Luxury Massage 🌿 Me interesa reservar:\n• Servicio: ${service.title}\n• Duración: ${chosen}\n¿Me confirman disponibilidad?`
      );
    },
    []
  );

  const getAppointmentUrl = useCallback((apt: Appointment) => {
    const message = [
      'Hola Oliva Luxury Massage 🌿 Acabo de enviar una solicitud de cita:',
      `• Servicio: ${apt.service_title}`,
      `• Duración: ${apt.duration_minutes} min (${formatCurrency(apt.price)})`,
      `• Fecha: ${formatDisplayDate(apt.appointment_date)}`,
      `• Hora: ${formatDisplayTime(apt.appointment_time)}`,
      `• Nombre: ${apt.client_name}`,
      `• Teléfono: ${apt.client_phone}`,
      apt.notes ? `• Notas: ${apt.notes}` : null,
      '',
      '¡Quedo atento/a a su confirmación!',
    ]
      .filter(Boolean)
      .join('\n');
    return buildWhatsAppUrl(message);
  }, []);

  const getClientReminderUrl = useCallback((apt: Appointment) => {
    const statusText =
      apt.status === 'confirmed'
        ? 'está *confirmada*'
        : apt.status === 'completed'
        ? 'ha sido completada — ¡gracias por visitarnos!'
        : 'está *pendiente de confirmar*';
    const message = `Hola ${apt.client_name} 🌿 Te escribimos de *Oliva Luxury Massage*. Tu cita de *${apt.service_title}* (${apt.duration_minutes} min) para el ${formatDisplayDate(apt.appointment_date)} a las ${formatDisplayTime(apt.appointment_time)} ${statusText}.`;
    return buildWhatsAppUrl(message, apt.client_phone);
  }, []);

  const getBillingUrl = useCallback((doc: QuoteInvoice) => {
    const label = doc.doc_type === 'invoice' ? 'Recibo / Factura' : 'Cotización';
    const lines = doc.items.map(
      (i) => `• ${i.qty}x ${i.description}: ${formatCurrency(i.qty * i.unit_price)}`
    );
    const payment = doc.payment_method === 'zelle' ? 'Zelle' : 'Efectivo';
    const message = [
      `*Oliva Luxury Massage* — ${label} ${doc.doc_number}`,
      `Cliente: ${doc.client_name}`,
      '',
      ...lines,
      doc.discount > 0 ? `Descuento: -${formatCurrency(doc.discount)}` : null,
      `*Total: ${formatCurrency(doc.total)}*`,
      `Método de pago: ${payment}`,
      '',
      '¡Gracias por elegirnos! 🌿',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
    return buildWhatsAppUrl(message, doc.client_phone || undefined);
  }, []);

  return {
    getGeneralUrl,
    getServiceUrl,
    getAppointmentUrl,
    getClientReminderUrl,
    getBillingUrl,
  };
}
