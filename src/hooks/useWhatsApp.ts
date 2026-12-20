// Fecha y hora: 2026-12-19 23:24:00-04:00
import { useCallback } from 'react';
import { buildWhatsAppUrl, formatCurrency, formatDisplayDate, formatDisplayTime } from '@/lib/utils';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { Appointment, QuoteInvoice, Service } from '@/types/domain';

function firstNameOf(fullName: string): string {
  const clean = fullName.trim();
  if (!clean) return '';
  return clean.split(/\s+/)[0];
}

export function useWhatsApp() {
  const language = useLanguageStore((s) => s.language);
  const business = useSettingsStore((s) => s.settings);

  const getGeneralUrl = useCallback(
    (customMessage?: string) =>
      buildWhatsAppUrl(
        customMessage ||
          (language === 'en'
            ? `Hello ${business.business_name} 🌿 I would love to schedule an appointment. What times do you have available?`
            : `Hola ${business.business_name} 🌿 Me gustaría agendar una cita. ¿Qué disponibilidad tienen hoy?`),
        business.whatsapp_number
      ),
    [language, business.business_name, business.whatsapp_number]
  );

  const getServiceUrl = useCallback(
    (service: Service, durationMinutes?: number, price?: number) => {
      const title = language === 'en' && service.title_en ? service.title_en : service.title;
      const chosen =
        durationMinutes && price
          ? `${durationMinutes} min (${formatCurrency(price)})`
          : service.durations.map((d) => `${d.minutes} min (${formatCurrency(d.price)})`).join(' / ');
      const msg =
        language === 'en'
          ? `Hello ${business.business_name} 🌿 I'm interested in booking:\n• Service: ${title}\n• Duration: ${chosen}\nCould you please confirm availability?`
          : `Hola ${business.business_name} 🌿 Me interesa reservar:\n• Servicio: ${title}\n• Duración: ${chosen}\n¿Me confirman disponibilidad?`;
      return buildWhatsAppUrl(msg, business.whatsapp_number);
    },
    [language, business.business_name, business.whatsapp_number]
  );

  const getAppointmentUrl = useCallback(
    (apt: Appointment) => {
      const message =
        language === 'en'
          ? [
              `Hello ${business.business_name} 🌿 I just submitted an appointment request:`,
              `• Service: ${apt.service_title}`,
              `• Duration: ${apt.duration_minutes} min (${formatCurrency(apt.price)})`,
              `• Date: ${formatDisplayDate(apt.appointment_date)}`,
              `• Time: ${formatDisplayTime(apt.appointment_time)}`,
              `• Name: ${apt.client_name}`,
              `• Phone: ${apt.client_phone}`,
              apt.notes ? `• Notes: ${apt.notes}` : null,
              '',
              'Looking forward to your confirmation. Thank you!',
            ]
          : [
              `Hola ${business.business_name} 🌿 Acabo de enviar una solicitud de cita:`,
              `• Servicio: ${apt.service_title}`,
              `• Duración: ${apt.duration_minutes} min (${formatCurrency(apt.price)})`,
              `• Fecha: ${formatDisplayDate(apt.appointment_date)}`,
              `• Hora: ${formatDisplayTime(apt.appointment_time)}`,
              `• Nombre: ${apt.client_name}`,
              `• Teléfono: ${apt.client_phone}`,
              apt.notes ? `• Notas: ${apt.notes}` : null,
              '',
              '¡Quedo atento/a a su confirmación! Muchas gracias.',
            ];
      return buildWhatsAppUrl(message.filter(Boolean).join('\n'), business.whatsapp_number);
    },
    [language, business.business_name, business.whatsapp_number]
  );

  const getClientReminderUrl = useCallback(
    (apt: Appointment) => {
      const friendlyName = firstNameOf(apt.client_name);
      const statusText =
        apt.status === 'confirmed'
          ? 'ha sido *confirmada* con mucho gusto'
          : apt.status === 'completed'
          ? 'fue completada — ¡muchas gracias por visitarnos y confiar en nosotros!'
          : 'se encuentra *pendiente de confirmación*';
      const message = `Estimado/a ${friendlyName}, esperamos que te encuentres muy bien 🌿\n\nTe saludamos de *${business.business_name}* para informarte que tu cita de *${apt.service_title}* (${apt.duration_minutes} min) programada para el ${formatDisplayDate(apt.appointment_date)} a las ${formatDisplayTime(apt.appointment_time)} ${statusText}.\n\nSi necesitas ajustar la hora o tienes alguna consulta, estamos a tu disposición. ¡Te esperamos!`;
      return buildWhatsAppUrl(message, apt.client_phone);
    },
    [business.business_name]
  );

  const getBillingUrl = useCallback(
    (doc: QuoteInvoice) => {
      const friendlyName = firstNameOf(doc.client_name);
      const payment = doc.payment_method === 'zelle' ? 'Zelle' : 'Efectivo';
      const lines = doc.items.map(
        (i) => `• ${i.qty} × ${i.description} — ${formatCurrency(i.qty * i.unit_price)}`
      );

      const message =
        doc.doc_type === 'quote'
          ? [
              `Estimado/a *${friendlyName}*, qué gusto saludarte 🌿`,
              '',
              `Desde *${business.business_name}* te compartimos con mucho cariño tu *Cotización N° ${doc.doc_number}* con el detalle de los tratamientos que consultaste:`,
              '',
              ...lines,
              '',
              `Subtotal: ${formatCurrency(doc.subtotal)}`,
              doc.discount > 0 ? `Descuento especial: -${formatCurrency(doc.discount)}` : null,
              `*Total estimado: ${formatCurrency(doc.total)}*`,
              `Método de pago disponible: ${payment}`,
              doc.valid_until ? `Vigencia: hasta el ${formatDisplayDate(doc.valid_until)}` : null,
              doc.notes ? `Nota: ${doc.notes}` : null,
              '',
              'Quedamos atentos si deseas ajustar algún detalle o confirmar la fecha y hora de tu visita. ¡Será un placer atenderte! ✨',
              `— Equipo ${business.business_name}`,
            ]
          : [
              `Estimado/a *${friendlyName}*, muchas gracias por tu visita 🌿`,
              '',
              `Desde *${business.business_name}* te enviamos el comprobante de tu *Factura N° ${doc.doc_number}* correspondiente a tu experiencia de bienestar:`,
              '',
              ...lines,
              '',
              `Subtotal: ${formatCurrency(doc.subtotal)}`,
              doc.discount > 0 ? `Descuento aplicado: -${formatCurrency(doc.discount)}` : null,
              `*Total: ${formatCurrency(doc.total)}*`,
              `Forma de pago: ${payment}`,
              doc.notes ? `Observaciones: ${doc.notes}` : null,
              '',
              'Agradecemos tu confianza y esperamos verte muy pronto para seguir cuidando de tu descanso. ¡Te deseamos un excelente día! ✨',
              `— Equipo ${business.business_name}`,
            ];

      return buildWhatsAppUrl(
        message.filter((line): line is string => line !== null).join('\n'),
        doc.client_phone || business.whatsapp_number
      );
    },
    [business.business_name, business.whatsapp_number]
  );

  return {
    getGeneralUrl,
    getServiceUrl,
    getAppointmentUrl,
    getClientReminderUrl,
    getBillingUrl,
  };
}
