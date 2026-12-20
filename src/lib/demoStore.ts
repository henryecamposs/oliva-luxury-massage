// Fecha y hora: 2026-12-19 15:48:00-04:00
// Datos semilla y persistencia local para operar en modo demo cuando Supabase aún no está configurado.
import { getLocalTodayISO } from '@/lib/utils';
import type {
  Appointment,
  BlogPost,
  FaqItem,
  QuoteInvoice,
  Service,
  Subscriber,
  Testimonial,
} from '@/types/domain';

export interface DemoDatabase {
  services: Service[];
  appointments: Appointment[];
  quotesInvoices: QuoteInvoice[];
  blogPosts: BlogPost[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  subscribers: Subscriber[];
  baseSubscriberCount: number; // Permite reflejar el contador realista inicial de 185 suscriptores
}

const STORAGE_KEY = 'oliva-luxury-demo-db-v1';

export function buildSeedDatabase(): DemoDatabase {
  const today = getLocalTodayISO();
  const nowIso = new Date().toISOString();

  const services: Service[] = [
    {
      id: 'srv-relajante',
      slug: 'masaje-relajante',
      title: 'Masaje Relajante',
      category: 'Masajes de Firma',
      description:
        'Masaje de cuerpo completo que alivia el estrés, reduce la tensión muscular y mejora la circulación. Promueve una profunda relajación física y mental, restaurando el bienestar y el equilibrio emocional.',
      image_url: '/assets/images/service-relajante.webp',
      icon_name: 'olive-branch',
      durations: [
        { minutes: 60, price: 100 },
        { minutes: 90, price: 150 },
      ],
      is_featured: true,
      is_active: true,
      sort_order: 1,
      created_at: nowIso,
    },
    {
      id: 'srv-terapeutico',
      slug: 'masaje-terapeutico',
      title: 'Masaje Terapéutico',
      category: 'Masajes de Firma',
      description:
        'Tratamiento enfocado en aliviar dolores crónicos, mejorar la movilidad y apoyar la recuperación muscular. Técnicas personalizadas y presión adecuada que ayudan a reducir la inflamación y restaurar el movimiento natural del cuerpo.',
      image_url: '/assets/images/service-terapeutico.webp',
      icon_name: 'aromaterapia',
      durations: [
        { minutes: 70, price: 120 },
        { minutes: 90, price: 160 },
      ],
      is_featured: true,
      is_active: true,
      sort_order: 2,
      created_at: nowIso,
    },
    {
      id: 'srv-oliva-luxury',
      slug: 'masaje-oliva-luxury',
      title: 'Masaje Oliva Luxury',
      category: 'Masajes de Firma',
      description:
        'Nuestra experiencia más exclusiva que combina aceites esenciales premium, piedras calientes, piedras de jade y masaje de cuero cabelludo, manos y pies para una relajación total. Te deja renovado, equilibrado y profundamente rejuvenecido.',
      image_url: '/assets/images/service-oliva-luxury.webp',
      icon_name: 'oliva-loto',
      durations: [
        { minutes: 60, price: 100 },
        { minutes: 80, price: 130 },
      ],
      is_featured: true,
      is_active: true,
      sort_order: 3,
      created_at: nowIso,
    },
  ];

  // 10 citas de ejemplo para hoy sumando exactamente $1,240 (alineado con el panel de administración del mockup)
  const appointments: Appointment[] = [
    {
      id: 'apt-1',
      client_name: 'Laura M.',
      client_phone: '7045550101',
      client_email: 'laura.m@example.com',
      service_id: 'srv-relajante',
      service_title: 'Masaje Relajante',
      duration_minutes: 60,
      price: 100,
      appointment_date: today,
      appointment_time: '09:00',
      status: 'confirmed',
      payment_method: 'zelle',
      notes: 'Preferencia por aroma de lavanda.',
      created_at: nowIso,
    },
    {
      id: 'apt-2',
      client_name: 'Carlos R.',
      client_phone: '7045550102',
      client_email: null,
      service_id: 'srv-terapeutico',
      service_title: 'Masaje Terapéutico',
      duration_minutes: 70,
      price: 120,
      appointment_date: today,
      appointment_time: '11:30',
      status: 'confirmed',
      payment_method: 'cash',
      notes: 'Enfoque en cuello y hombros.',
      created_at: nowIso,
    },
    {
      id: 'apt-3',
      client_name: 'Sofía G.',
      client_phone: '7045550103',
      client_email: 'sofia.g@example.com',
      service_id: 'srv-oliva-luxury',
      service_title: 'Masaje Oliva Luxury',
      duration_minutes: 80,
      price: 130,
      appointment_date: today,
      appointment_time: '15:00',
      status: 'pending',
      payment_method: 'pending',
      notes: 'Primera visita al spa.',
      created_at: nowIso,
    },
    {
      id: 'apt-4',
      client_name: 'Valeria T.',
      client_phone: '9845550104',
      client_email: null,
      service_id: 'srv-relajante',
      service_title: 'Masaje Relajante',
      duration_minutes: 90,
      price: 150,
      appointment_date: today,
      appointment_time: '10:15',
      status: 'completed',
      payment_method: 'zelle',
      notes: null,
      created_at: nowIso,
    },
    {
      id: 'apt-5',
      client_name: 'Miguel A.',
      client_phone: '7045550105',
      client_email: null,
      service_id: 'srv-terapeutico',
      service_title: 'Masaje Terapéutico',
      duration_minutes: 90,
      price: 160,
      appointment_date: today,
      appointment_time: '12:45',
      status: 'completed',
      payment_method: 'cash',
      notes: 'Recuperación deportiva.',
      created_at: nowIso,
    },
    {
      id: 'apt-6',
      client_name: 'Elena P.',
      client_phone: '7045550106',
      client_email: null,
      service_id: 'srv-oliva-luxury',
      service_title: 'Masaje Oliva Luxury',
      duration_minutes: 60,
      price: 100,
      appointment_date: today,
      appointment_time: '13:30',
      status: 'confirmed',
      payment_method: 'zelle',
      notes: null,
      created_at: nowIso,
    },
    {
      id: 'apt-7',
      client_name: 'Daniela C.',
      client_phone: '9845550107',
      client_email: null,
      service_id: 'srv-relajante',
      service_title: 'Masaje Relajante',
      duration_minutes: 60,
      price: 100,
      appointment_date: today,
      appointment_time: '16:15',
      status: 'confirmed',
      payment_method: 'cash',
      notes: null,
      created_at: nowIso,
    },
    {
      id: 'apt-8',
      client_name: 'Andrés V.',
      client_phone: '7045550108',
      client_email: null,
      service_id: 'srv-terapeutico',
      service_title: 'Masaje Terapéutico',
      duration_minutes: 70,
      price: 120,
      appointment_date: today,
      appointment_time: '17:30',
      status: 'confirmed',
      payment_method: 'zelle',
      notes: null,
      created_at: nowIso,
    },
    {
      id: 'apt-9',
      client_name: 'Camila S.',
      client_phone: '7045550109',
      client_email: null,
      service_id: 'srv-oliva-luxury',
      service_title: 'Masaje Oliva Luxury',
      duration_minutes: 80,
      price: 130,
      appointment_date: today,
      appointment_time: '18:30',
      status: 'confirmed',
      payment_method: 'cash',
      notes: null,
      created_at: nowIso,
    },
    {
      id: 'apt-10',
      client_name: 'Gabriela L.',
      client_phone: '9845550110',
      client_email: null,
      service_id: 'srv-oliva-luxury',
      service_title: 'Masaje Oliva Luxury',
      duration_minutes: 80,
      price: 130,
      appointment_date: today,
      appointment_time: '19:30',
      status: 'pending',
      payment_method: 'pending',
      notes: 'Confirmar por WhatsApp.',
      created_at: nowIso,
    },
  ];

  const quotesInvoices: QuoteInvoice[] = [
    {
      id: 'doc-1',
      doc_number: 'FAC-261219-104',
      doc_type: 'invoice',
      appointment_id: 'apt-4',
      client_name: 'Valeria T.',
      client_phone: '9845550104',
      items: [{ description: 'Masaje Relajante (90 min)', qty: 1, unit_price: 150 }],
      subtotal: 150,
      discount: 0,
      total: 150,
      payment_method: 'zelle',
      status: 'paid',
      created_at: nowIso,
    },
    {
      id: 'doc-2',
      doc_number: 'COT-261219-208',
      doc_type: 'quote',
      appointment_id: null,
      client_name: 'Paquete Pareja Oliva',
      client_phone: '7045550199',
      items: [
        { description: 'Masaje Oliva Luxury (80 min)', qty: 2, unit_price: 130 },
        { description: 'Compresas herbales aromáticas', qty: 2, unit_price: 15 },
      ],
      subtotal: 290,
      discount: 20,
      total: 270,
      payment_method: 'cash',
      status: 'sent',
      created_at: nowIso,
    },
  ];

  const blogPosts: BlogPost[] = [
    {
      id: 'post-1',
      slug: 'beneficios-del-masaje-contra-el-estres-cotidiano',
      title: 'Beneficios del masaje contra el estrés cotidiano',
      excerpt:
        'Descubre cómo una sesión semanal de masaje relajante regula el cortisol, libera la tensión acumulada en hombros y favorece un descanso profundo.',
      content_md: `## Por qué tu cuerpo guarda el estrés del día a día

Cuando atravesamos jornadas largas, la musculatura del cuello, los hombros y la zona lumbar permanece en estado de alerta. Con el tiempo, esta tensión sostenida provoca fatiga, dolores de cabeza y dificultades para conciliar el sueño.

## Tres beneficios inmediatos de una sesión en Oliva

- **Calma del sistema nervioso:** Los movimientos suaves y rítmicos junto con la aromaterapia activan la respuesta parasimpática, ayudando a disminuir el ritmo cardíaco y la ansiedad.
- **Mejor circulación sanguínea:** Al oxigenar los tejidos, se reduce la sensación de pesadez y se acelera la recuperación muscular.
- **Sueño más reparador:** La liberación natural de serotonina y endorfinas prepara el cuerpo para un descanso continuo durante toda la noche.

### Recomendación de nuestras terapeutas

Agenda tu **Masaje Relajante** de 60 o 90 minutos al menos una vez al mes. Complementa la experiencia hidratándote bien con agua tibia o infusión herbal después de tu visita.`,
      cover_image_url: '/assets/images/blog-estres.webp',
      seo_title: 'Beneficios del masaje contra el estrés cotidiano | Oliva Luxury Massage',
      seo_description:
        'Conoce cómo el masaje relajante y la aromaterapia ayudan a aliviar el estrés diario, mejorar la circulación y recuperar un descanso reparador.',
      is_published: true,
      published_at: '2026-12-10T14:00:00Z',
      created_at: '2026-12-10T14:00:00Z',
    },
    {
      id: 'post-2',
      slug: 'como-las-piedras-calientes-restauran-tu-energia',
      title: 'Cómo las piedras calientes restauran tu energía',
      excerpt:
        'El calor profundo de las piedras volcánicas de basalto relaja las fibras musculares en minutos y devuelve equilibrio térmico a todo el cuerpo.',
      content_md: `## La ciencia suave del calor volcánico

Las piedras de basalto conservan el calor de forma uniforme y progresiva. Al colocarlas y deslizarlas cuidadosamente con aceites esenciales cálidos sobre la espalda y puntos estratégicos, el calor penetra más profundamente que la presión manual por sí sola.

## ¿Para quién es ideal esta terapia?

- Personas con **rigidez en espalda alta o zona lumbar**.
- Quienes sienten **manos o pies fríos** por mala circulación o fatiga.
- Clientes que buscan una desconexión profunda como la del **Masaje Oliva Luxury**.

### Un ritual pensado para ti

En cada sesión combinamos temperatura regulada, toallas calientes y compresas herbales para lograr una sensación de serenidad duradera sin molestia ni fatiga.`,
      cover_image_url: '/assets/images/blog-piedras.webp',
      seo_title: 'Cómo las piedras calientes restauran tu energía | Oliva Luxury Massage',
      seo_description:
        'Descubre los beneficios de la terapia con piedras calientes de basalto para aliviar la tensión muscular profunda y renovar tu energía.',
      is_published: true,
      published_at: '2026-12-04T14:00:00Z',
      created_at: '2026-12-04T14:00:00Z',
    },
    {
      id: 'post-3',
      slug: 'aromaterapia-y-aceite-de-oliva-en-tu-ritual',
      title: 'Aromaterapia y aceite de oliva en tu ritual de bienestar',
      excerpt:
        'Por qué elegimos fórmulas botánicas puras y notas cálidas mediterráneas para nutrir tu piel mientras relajas tu mente.',
      content_md: `## El poder del aroma en tu primera respiración

Desde el momento en que entras al santuario, el sentido del olfato envía señales directas al sistema límbico, la región cerebral asociada a la calma y la memoria emocional.

## Nuestras mezclas favoritas

- **Lavanda y bergamota:** Ideales para sesiones nocturnas enfocadas en el descanso.
- **Eucalipto y romero:** Revitalizan la respiración y acompañan el **Masaje Terapéutico**.
- **Base nutritiva con esencia de oliva:** Deja la piel luminosa, sedosa y protegida sin sensación pegajosa.`,
      cover_image_url: '/assets/images/blog-estres.webp',
      seo_title: 'Aromaterapia y aceite de oliva | Oliva Luxury Massage',
      seo_description:
        'Conoce cómo combinamos aceites esenciales puros y notas botánicas mediterráneas en cada tratamiento de Oliva Luxury Massage.',
      is_published: true,
      published_at: '2026-11-28T14:00:00Z',
      created_at: '2026-11-28T14:00:00Z',
    },
  ];

  const testimonials: Testimonial[] = [
    {
      id: 'test-1',
      client_name: 'Sofía M.',
      rating: 5,
      comment: 'Una experiencia inolvidable. El Masaje Oliva Luxury me dejó completamente renovada.',
      is_approved: true,
      created_at: '2026-12-12T10:00:00Z',
    },
    {
      id: 'test-2',
      client_name: 'Laura M.',
      rating: 5,
      comment:
        'Desde el aroma hasta las toallas calientes, todo se siente cuidado con muchísimo cariño. Mi santuario favorito.',
      is_approved: true,
      created_at: '2026-12-08T16:30:00Z',
    },
    {
      id: 'test-3',
      client_name: 'Carlos R.',
      rating: 5,
      comment:
        'El Masaje Terapéutico alivió la tensión en cuello y hombros que arrastraba hace meses. Atención impecable.',
      is_approved: true,
      created_at: '2026-12-02T12:15:00Z',
    },
    {
      id: 'test-4',
      client_name: 'Patricia H.',
      rating: 5,
      comment: 'Me encantó lo fácil que fue agendar por WhatsApp y la puntualidad de la sesión.',
      is_approved: false,
      created_at: '2026-12-18T19:00:00Z',
    },
  ];

  const faqs: FaqItem[] = [
    {
      id: 'faq-1',
      question: '¿Necesito agendar cita con anticipación?',
      answer:
        'Sí, atendemos exclusivamente solo con cita previa para garantizar un espacio tranquilo, privado y preparado para ti. Nuestro horario diario es de 9:00 AM a 8:30 PM.',
      sort_order: 1,
      is_active: true,
    },
    {
      id: 'faq-2',
      question: '¿Qué métodos de pago aceptan?',
      answer: 'Aceptamos pagos cómodamente en Efectivo y Zelle.',
      sort_order: 2,
      is_active: true,
    },
    {
      id: 'faq-3',
      question: '¿Qué incluye la mayoría de los tratamientos?',
      answer:
        'Aromaterapia con aceites esenciales, toallas calientes, piedras calientes, compresas herbales y atención 100% personalizada adaptada a tu cuerpo.',
      sort_order: 3,
      is_active: true,
    },
    {
      id: 'faq-4',
      question: '¿Cómo confirmo o reprogramo mi cita?',
      answer:
        'Al completar el formulario de reserva se abre WhatsApp con el mensaje listo para confirmar al instante. Puedes reprogramar avisándonos con al menos 4 horas de anticipación.',
      sort_order: 4,
      is_active: true,
    },
    {
      id: 'faq-5',
      question: '¿Qué diferencia hay entre el Masaje Relajante y el Terapéutico?',
      answer:
        'El Relajante utiliza maniobras fluidas y presión suave para reducir el estrés y calmar la mente. El Terapéutico emplea técnicas focalizadas de presión moderada a profunda para liberar contracturas y mejorar la movilidad.',
      sort_order: 5,
      is_active: true,
    },
  ];

  const subscribers: Subscriber[] = [
    { id: 'sub-1', email: 'sofia.m@example.com', name: 'Sofía M.', created_at: '2026-12-01T12:00:00Z' },
    { id: 'sub-2', email: 'laura.m@example.com', name: 'Laura M.', created_at: '2026-12-05T12:00:00Z' },
    { id: 'sub-3', email: 'carlos.r@example.com', name: 'Carlos R.', created_at: '2026-12-11T12:00:00Z' },
  ];

  return {
    services,
    appointments,
    quotesInvoices,
    blogPosts,
    testimonials,
    faqs,
    subscribers,
    baseSubscriberCount: 182, // 182 + 3 visibles = 185 suscriptores iniciales
  };
}

export function loadDemoDb(): DemoDatabase {
  if (typeof window === 'undefined') return buildSeedDatabase();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedDatabase();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as DemoDatabase;
  } catch {
    return buildSeedDatabase();
  }
}

export function saveDemoDb(db: DemoDatabase): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoDb(): DemoDatabase {
  const seed = buildSeedDatabase();
  saveDemoDb(seed);
  return seed;
}
