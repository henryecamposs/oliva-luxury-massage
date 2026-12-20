-- Fecha y hora: 2026-12-20 00:08:00-04:00
-- Agrega columnas question_en y answer_en a public.faqs y traduce las 5 FAQs existentes al inglés.

alter table public.faqs add column if not exists question_en text;
alter table public.faqs add column if not exists answer_en text;

update public.faqs set
  question_en = coalesce(question_en, 'Do I need to book an appointment in advance?'),
  answer_en = coalesce(answer_en, 'Yes, we operate strictly by appointment to ensure a quiet, private space prepared especially for you. Our daily hours are 9:00 AM to 8:30 PM.')
where question like '%agendar cita con anticipación%';

update public.faqs set
  question_en = coalesce(question_en, 'What payment methods do you accept?'),
  answer_en = coalesce(answer_en, 'We accept Cash and Zelle when confirming or completing your session at the spa.')
where question like '%métodos de pago%';

update public.faqs set
  question_en = coalesce(question_en, 'What is included in most treatments?'),
  answer_en = coalesce(answer_en, 'Our sessions include essential oil aromatherapy, hot towels, hot stones, herbal compresses, and 100% personalized care tailored to your tension areas.')
where question like '%incluye la mayoría%';

update public.faqs set
  question_en = coalesce(question_en, 'How do I confirm or reschedule my appointment?'),
  answer_en = coalesce(answer_en, 'After submitting your request on our website, WhatsApp will open with your details ready to confirm instantly. To reschedule, please message us at least 4 hours in advance.')
where question like '%confirmo o reprogramo%';

update public.faqs set
  question_en = coalesce(question_en, 'What is the difference between Therapeutic and Relaxing Massage?'),
  answer_en = coalesce(answer_en, 'Relaxing Massage uses smooth, flowing pressure to calm the nervous system and reduce stress. Therapeutic Massage applies focused pressure on muscle knots, chronic pain, and mobility recovery.')
where question like '%diferencia%';

notify pgrst, 'reload schema';

select question, question_en from public.faqs order by sort_order asc;
