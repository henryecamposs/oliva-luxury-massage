// Fecha y hora: 2026-12-19 23:24:00-04:00
import { useEffect, useState } from 'react';
import { Delete, ShieldAlert } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PinConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expectedPin: string;
  title?: string;
  description?: string;
  onConfirm: () => Promise<void> | void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'];

export function PinConfirmDialog({
  open,
  onOpenChange,
  expectedPin,
  title = 'Confirmar con PIN de Seguridad',
  description = 'Ingresa el PIN de 5 dígitos para autorizar la eliminación de este documento.',
  onConfirm,
}: PinConfirmDialogProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const targetPin = expectedPin.trim() || '13207';

  useEffect(() => {
    if (open) {
      setPin('');
      setError(null);
    }
  }, [open]);

  const handleKey = (key: string) => {
    setError(null);
    if (key === 'C') {
      setPin('');
      return;
    }
    if (key === 'DEL') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    setPin((prev) => (prev.length < targetPin.length ? prev + key : prev));
  };

  const handleConfirm = async () => {
    if (pin !== targetPin) {
      setError('PIN incorrecto. Verifica el código e intenta de nuevo.');
      setPin('');
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xs sm:max-w-sm">
        <DialogHeader>
          <div className="mx-auto mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-destructive">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <DialogTitle className="text-center">{title}</DialogTitle>
          <DialogDescription className="text-center">{description}</DialogDescription>
        </DialogHeader>

        {/* Indicador de dígitos */}
        <div className="flex justify-center gap-2.5 py-1" aria-label="PIN ingresado">
          {Array.from({ length: targetPin.length }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'flex h-11 w-10 items-center justify-center rounded-lg border text-lg font-bold transition-colors',
                pin[i]
                  ? 'border-olive-900 bg-olive-900 text-ivory'
                  : 'border-gold-500/45 bg-white text-olive-900'
              )}
            >
              {pin[i] ? '•' : ''}
            </span>
          ))}
        </div>

        {error ? <p className="text-center text-xs font-medium text-destructive">{error}</p> : null}

        {/* Selector / Teclado numérico */}
        <div className="grid grid-cols-3 gap-2">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleKey(key)}
              className="flex h-12 items-center justify-center rounded-xl border border-gold-500/40 bg-white text-base font-semibold text-olive-900 transition-colors hover:bg-cream active:scale-95 cursor-pointer"
            >
              {key === 'DEL' ? <Delete className="h-4 w-4" /> : key}
            </button>
          ))}
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="flex-1"
            disabled={pin.length < targetPin.length || submitting}
            onClick={() => void handleConfirm()}
          >
            {submitting ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
