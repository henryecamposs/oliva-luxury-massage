// Fecha y hora: 2026-12-19 15:59:00-04:00
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, ChevronLeft, ChevronRight, Loader2, Star } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { AboutModal } from '@/components/shared/AboutModal';
import { HairlineHeading, HeroGoldWave, SectionHeading, WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { ReviewModal } from '@/components/shared/ReviewModal';
import { ServiceCard } from '@/components/shared/ServiceCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Skeleton,
} from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { env } from '@/config/env';
import { siteConfig } from '@/config/site';
import { useBlog } from '@/hooks/useBlog';
import { useServices } from '@/hooks/useServices';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { subscribersService } from '@/services/subscribers.service';
import { testimonialsService } from '@/services/testimonials.service';
import { useTranslation } from '@/store/useLanguageStore';
import type { FaqItem, Testimonial } from '@/types/domain';

const subscribeSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido.'),
});

type SubscribeValues = z.infer<typeof subscribeSchema>;

export default function HomePage() {
  const { services, loading: loadingServices } = useServices();
  const { posts } = useBlog();
  const { getGeneralUrl } = useWhatsApp();
  const { toast } = useToast();
  const { language, t } = useTranslation();

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const subForm = useForm<SubscribeValues>({
    resolver: zodResolver(subscribeSchema),
    defaultValues: { email: '' },
  });

  useEffect(() => {
    void testimonialsService.listApproved().then(setTestimonials);
    void testimonialsService.listFaqs().then(setFaqs);
  }, []);

  const featuredServices = services.filter((s) => s.is_featured).slice(0, 3);
  const displayServices = featuredServices.length > 0 ? featuredServices : services.slice(0, 3);
  const currentReview = testimonials[reviewIdx % Math.max(1, testimonials.length)];
  const highlightPosts = posts.slice(0, 2);

  const onSubscribe = async (values: SubscribeValues) => {
    setSubscribing(true);
    try {
      await subscribersService.subscribe(values.email);
      subForm.reset();
      toast({
        kind: 'success',
        title: '¡Suscripción confirmada!',
        description: 'Te enviaremos novedades y promociones exclusivas de Oliva Luxury Massage.',
      });
    } catch (err) {
      subForm.setError('email', {
        message: err instanceof Error ? err.message : 'No pudimos registrar tu correo.',
      });
    } finally {
      setSubscribing(false);
    }
  };

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'DaySpa',
      name: siteConfig.name,
      url: env.siteUrl,
      image: `${env.siteUrl}/assets/hero-spa.webp`,
      description: siteConfig.heroSubtitle,
      telephone: `+1-${siteConfig.phones.primary}`,
      paymentAccepted: 'Cash, Zelle',
      priceRange: '$$',
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ],
          opens: '09:00',
          closes: '20:30',
        },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Masajes de Firma',
        itemListElement: displayServices.map((s) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: s.title,
            description: s.description,
          },
          priceSpecification: s.durations.map((d) => ({
            '@type': 'PriceSpecification',
            price: d.price,
            priceCurrency: 'USD',
            name: `${d.minutes} min`,
          })),
        })),
      },
    },
    ...(faqs.length > 0
      ? [
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        },
      ]
      : []),
  ];

  return (
    <PublicLayout>
      <SeoHead
        title="Oliva Luxury Massage | Bienestar y Relajación de Lujo"
        description="Santuario de masajes terapéuticos, relajantes y de lujo. Aromaterapia, toallas y piedras calientes, atención solo con cita. Agenda por WhatsApp."
        path="/"
        jsonLd={jsonLd}
      />

      {/* =================================================================
          HERO SECTION (Exact match Desktop & Mobile Mockups)
          ================================================================= */}
      <section className="relative overflow-hidden bg-ivory">
        {/* Hero Móvil */}
        <div className="md:hidden">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src="/assets/hero-spa-mobile.webp"
              alt="Santuario Oliva Luxury Massage con velas, aceite de oliva y piedras calientes"
              width={1080}
              height={675}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
            <HeroGoldWave className="absolute -bottom-px inset-x-0 h-10" />
          </div>

          <div className="px-4 pt-3 pb-6 text-center space-y-3.5">
            <p className="font-script italic text-[30px] leading-none font-medium text-gold-500">
              {siteConfig.tagline}
            </p>
            <h1 className="sr-only">{siteConfig.heroTitle}</h1>
            <Button asChild size="lg" className="w-full h-12 rounded-xl text-[15.5px] font-semibold">
              <a href={getGeneralUrl()} target="_blank" rel="noopener noreferrer">
                {t.hero.ctaPrimary}
                <WhatsAppGlyph className="h-5 w-5" />
              </a>
            </Button>
          </div>
        </div>

        {/* Hero Escritorio */}
        <div className="relative hidden md:block min-h-[430px] lg:min-h-[470px]">
          <img
            src="/assets/hero-spa.webp"
            alt="Velas encendidas, aceite de oliva, toallas enrolladas y piedras calientes sobre travertino"
            width={1920}
            height={1080}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div aria-hidden="true" className="hero-fade-mask absolute inset-0" />

          <div className="container relative z-10 flex min-h-[430px] lg:min-h-[470px] items-center pb-20 pt-10">
            <div className="max-w-[560px] space-y-4">
              <p className="font-script italic text-[34px] lg:text-[42px] leading-none font-medium text-gold-500">
                {siteConfig.tagline}
              </p>
              <h1 className="font-serif text-[40px] lg:text-[48px] font-semibold leading-[1.09] tracking-[-0.015em] text-olive-900">
                {t.hero.titleLine1}
                <br />
                {t.hero.titleLine2}
              </h1>
              <p className="max-w-[44ch] text-[15.5px] leading-relaxed text-olive-900/85">
                {t.hero.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="default" className="h-11 rounded-lg px-5">
                  <a href={getGeneralUrl()} target="_blank" rel="noopener noreferrer">
                    {t.hero.ctaPrimary}
                    <WhatsAppGlyph className="h-4 w-4" />
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  className="h-11 rounded-lg px-5"
                  onClick={() =>
                    document.querySelector('#masajes')?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  {t.hero.ctaSecondary}
                </Button>
              </div>
            </div>
          </div>

          <HeroGoldWave className="absolute -bottom-px inset-x-0 z-20" />
        </div>
      </section>

      {/* =================================================================
          MASAJES DE FIRMA
          ================================================================= */}
      <section id="masajes" className="container py-6 md:py-10">
        <div className="mx-auto max-w-5xl space-y-5 md:space-y-6">
          <SectionHeading title={t.sections.signatureMassages} />

          {loadingServices && displayServices.length === 0 ? (
            <div className="space-y-4">
              {[1, 2, 3].map((idx) => (
                <Skeleton key={idx} className="h-[118px] w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {displayServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================
          INCLUIDO EN LA MAYORÍA DE LOS TRATAMIENTOS (5 Iconos Personalizados)
          ================================================================= */}
      <section className="container py-6 md:py-8">
        <div className="mx-auto max-w-5xl space-y-5">
          <HairlineHeading title={t.sections.includedTitle} />

          <div className="grid grid-cols-5 gap-1 sm:gap-5 text-center">
            {siteConfig.inclusions.map((item) => {
              const inc = t.inclusions[item.id as keyof typeof t.inclusions];
              return (
                <div key={item.id} className="flex min-w-0 flex-col items-center gap-1.5 sm:gap-2">
                  <div className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-white/95 md:bg-transparent border border-gold-500/35 md:border-none shadow-sm md:shadow-none p-1.5 md:p-0">
                    <img
                      src={item.icon}
                      alt={inc.title}
                      loading="lazy"
                      decoding="async"
                      width={58}
                      height={58}
                      className="h-9 w-9 sm:h-14 sm:w-14 object-contain"
                    />
                  </div>
                  <div className="min-w-0 px-0.5 space-y-0.5">
                    <p className="text-[9.5px] sm:text-[12px] font-semibold md:font-bold leading-[1.2] text-olive-900 capitalize md:uppercase tracking-tight md:tracking-[0.02em] break-words">
                      {inc.title.toLowerCase()}
                    </p>
                    <p className="hidden md:block text-[11.5px] text-olive-600">{inc.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          QUIÉNES SOMOS
          ================================================================= */}
      <section id="quienes-somos" className="container py-8 md:py-11">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-7 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-xl border border-gold-500/35 shadow-luxury aspect-[16/10]">
              <img
                src={siteConfig.about.image}
                alt="Especialista certificada de Oliva Luxury Massage en el santuario"
                loading="lazy"
                decoding="async"
                width={1200}
                height={750}
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="md:col-span-6 space-y-3.5">
            <p className="text-xs font-semibold tracking-[0.06em] text-gold-700">
              {t.sections.aboutEyebrow}
            </p>
            <h2 className="font-serif text-2xl sm:text-[30px] font-semibold leading-tight text-olive-900">
              {t.sections.aboutTitle}
            </h2>
            <p className="text-[14.5px] leading-relaxed text-olive-600">{t.sections.aboutBody}</p>
            <div className="pt-1.5">
              <Button
                type="button"
                className="h-10 rounded-lg px-5 text-[13.5px]"
                onClick={() => setAboutOpen(true)}
              >
                {t.sections.aboutCta} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          TESTIMONIOS & CONSEJOS PARA TU BIENESTAR (2 Tarjetas Lado a Lado)
          ================================================================= */}
      <section id="testimonios" className="container py-4 md:py-6">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2">
          {/* Testimonios */}
          <article className="luxury-card flex flex-col justify-between p-5 sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-semibold text-olive-900">{t.sections.testimonialsTitle}</h2>
                <div className="flex items-center gap-0.5" aria-label="Calificación 5 estrellas">
                  {Array.from({ length: currentReview?.rating ?? 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold-500 text-gold-500" />
                  ))}
                </div>
              </div>

              {currentReview ? (
                <blockquote className="space-y-1.5">
                  <p className="text-[14.5px] leading-relaxed text-olive-900/90">
                    {currentReview.comment}
                  </p>
                  <footer className="text-xs font-medium text-olive-600">
                    — {currentReview.client_name}
                  </footer>
                </blockquote>
              ) : (
                <p className="text-sm text-olive-600">{t.sections.testimonialsEmpty}</p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gold-500/25 pt-3">
              <button
                type="button"
                onClick={() => setReviewOpen(true)}
                className="text-xs font-semibold text-gold-700 hover:underline cursor-pointer"
              >
                {t.sections.writeReview}
              </button>

              {testimonials.length > 1 ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Testimonio anterior"
                    onClick={() =>
                      setReviewIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full text-olive-700 hover:bg-cream cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Siguiente testimonio"
                    onClick={() => setReviewIdx((prev) => (prev + 1) % testimonials.length)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-olive-700 hover:bg-cream cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          </article>

          {/* Consejos para tu Bienestar */}
          <article className="luxury-card flex flex-col justify-between p-5 sm:p-6">
            <div>
              <h2 className="font-serif text-xl font-semibold text-olive-900">
                {t.sections.blogTipsTitle}
              </h2>
              <div className="mt-2 divide-y divide-gold-500/30">
                {highlightPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="flex items-center justify-between gap-3 py-3 text-[14px] font-medium text-olive-900 transition-colors hover:text-gold-700"
                  >
                    <span>{language === 'en' && post.title_en ? post.title_en : post.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-2 border-t border-gold-500/25 pt-3">
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 hover:underline"
              >
                {t.sections.seeAllArticles} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* =================================================================
          PREGUNTAS FRECUENTES (FAQ + Schema FAQPage)
          ================================================================= */}
      {faqs.length > 0 ? (
        <section id="preguntas" className="container py-8 md:py-10">
          <div className="mx-auto max-w-4xl space-y-4">
            <HairlineHeading title={t.sections.faqTitle} />
            <div className="luxury-card px-5 sm:px-7 py-1">
              <Accordion type="single" collapsible>
                {faqs.map((item) => (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger>
                      {language === 'en' && item.question_en ? item.question_en : item.question}
                    </AccordionTrigger>
                    <AccordionContent>
                      {language === 'en' && item.answer_en ? item.answer_en : item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>
      ) : null}

      {/* =================================================================
          SUSCRÍBETE A NOVEDADES Y PROMOCIONES (Franja Crema con Bordes Dorados)
          ================================================================= */}
      <section className="border-y border-gold-500/45 bg-cream">
        <div className="container py-5">
          <form
            onSubmit={subForm.handleSubmit(onSubscribe)}
            className="mx-auto flex max-w-4xl flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-4"
            noValidate
          >
            <label
              htmlFor="newsletter-email"
              className="font-serif text-[17px] sm:text-[18px] font-semibold text-olive-900 whitespace-nowrap text-center sm:text-left"
            >
              {t.sections.newsletterLabel}
            </label>
            <div className="flex flex-1 max-w-md flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
              <Input
                id="newsletter-email"
                type="email"
                placeholder={t.sections.newsletterPlaceholder}
                aria-invalid={Boolean(subForm.formState.errors.email)}
                className="h-10 bg-white border-gold-500/45"
                {...subForm.register('email')}
              />
              <Button
                type="submit"
                disabled={subscribing}
                className="h-10 shrink-0 rounded-lg px-5 text-[13.5px]"
              >
                {subscribing ? <Loader2 className="h-4 w-4 animate-spin" /> : t.sections.newsletterButton}
              </Button>
            </div>
          </form>
          {subForm.formState.errors.email ? (
            <p className="mt-1.5 text-center text-xs font-medium text-destructive">
              {subForm.formState.errors.email.message}
            </p>
          ) : null}
        </div>
      </section>

      <AboutModal open={aboutOpen} onOpenChange={setAboutOpen} />
      <ReviewModal
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        onSubmitted={() => {
          void testimonialsService.listApproved().then((data) => {
            setTestimonials(data);
            setReviewIdx(0);
          });
        }}
      />
    </PublicLayout>
  );
}
