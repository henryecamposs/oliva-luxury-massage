// Fecha y hora: 2026-12-19 15:54:00-04:00
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Star } from 'lucide-react';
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
import { testimonialsService } from '@/services/testimonials.service';
import { cn } from '@/lib/utils';

const reviewSchema = z.object({
  client_name: z.string().min(2, 'Ingresa tu nombre.'),
  comment: z.string().min(8, 'Cuéntanos brevemente tu experiencia (mín. 8 caracteres).'),
});

type ReviewValues = z.infer<typeof reviewSchema>;

export function ReviewModal({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { client_name: '', comment: '' },
  });

  const onSubmit = async (values: ReviewValues) => {
    setSubmitting(true);
    try {
      await testimonialsService.submitPublic({
        client_name: values.client_name,
        rating,
        comment: values.comment,
      });
      toast({
        kind: 'success',
        title: '¡Gracias por tu reseña!',
        description: 'Tu reseña ya está publicada en nuestro sitio.',
      });
      form.reset();
      setRating(5);
      onSubmitted?.();
      onOpenChange(false);
    } catch (err) {
      toast({
        kind: 'error',
        title: 'No se pudo enviar tu reseña',
        description: err instanceof Error ? err.message : 'Intenta nuevamente.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Comparte tu Experiencia</DialogTitle>
          <DialogDescription>
            Tu opinión nos ayuda a seguir brindando un cuidado excepcional.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Calificación</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Calificar con ${value} estrellas`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={cn(
                      'h-6 w-6 transition-colors',
                      value <= rating ? 'fill-gold-500 text-gold-500' : 'text-gold-200'
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rev-name">Tu nombre</Label>
            <Input id="rev-name" placeholder="Ej. Sofía M." {...form.register('client_name')} />
            {form.formState.errors.client_name ? (
              <p className="text-xs text-destructive">{form.formState.errors.client_name.message}</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rev-comment">Tu comentario</Label>
            <Textarea
              id="rev-comment"
              placeholder="¿Qué fue lo que más disfrutaste de tu sesión?"
              {...form.register('comment')}
            />
            {form.formState.errors.comment ? (
              <p className="text-xs text-destructive">{form.formState.errors.comment.message}</p>
            ) : null}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Enviar Reseña
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
