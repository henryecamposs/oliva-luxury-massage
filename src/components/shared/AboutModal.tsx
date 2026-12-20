// Fecha y hora: 2026-12-20 00:08:00-04:00
import { Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { useBookingStore } from '@/store/useBookingStore';
import { useTranslation } from '@/store/useLanguageStore';

export function AboutModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { openBooking } = useBookingStore();
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <p className="font-script italic text-lg text-gold-600">{siteConfig.tagline}</p>
          <DialogTitle>{t.aboutModal.title}</DialogTitle>
          <DialogDescription>{t.aboutModal.body}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-gold-500/40 aspect-[16/10]">
            <img
              src={siteConfig.about.image}
              alt={t.aboutModal.title}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <p className="text-sm leading-relaxed text-olive-600">{t.aboutModal.extended}</p>
          <ul className="space-y-2">
            {t.aboutModal.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-olive-900">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-olive-100 text-olive-900">
                  <Check className="h-3.5 w-3.5 text-olive-700" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {t.aboutModal.close}
            </Button>
            <Button
              onClick={() => {
                onOpenChange(false);
                openBooking();
              }}
            >
              {t.aboutModal.book}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
