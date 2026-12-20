// Fecha y hora: 2026-12-19 15:54:00-04:00
import { useRef, useState } from 'react';
import { Loader2, UploadCloud } from 'lucide-react';
import { optimizeImageToWebP } from '@/lib/imageOptimizer';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  onUpload: (blob: Blob, fileName: string, fallbackDataUrl: string) => Promise<string>;
  label?: string;
  aspectClass?: string;
}

export function ImageUploader({
  value,
  onChange,
  onUpload,
  label = 'Subir o tomar foto',
  aspectClass = 'aspect-video',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const optimized = await optimizeImageToWebP(file, { maxSize: 1200, quality: 0.82 });
      const finalUrl = await onUpload(optimized.blob, optimized.fileName, optimized.dataUrl);
      onChange(finalUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo procesar la imagen.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border border-dashed border-gold-500/70 bg-cream/60',
          aspectClass
        )}
      >
        {value ? (
          <img src={value} alt="Vista previa" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-olive-600">
            <img
              src="/assets/icons/camara-servicios.webp"
              alt=""
              className="h-12 w-12 object-contain opacity-85"
            />
            <span className="text-xs font-medium">Se comprimirá automáticamente a WebP</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg bg-olive-900/90 px-3 py-2 text-xs font-semibold text-ivory shadow hover:bg-olive-700 cursor-pointer disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Optimizando...
            </>
          ) : (
            <>
              <UploadCloud className="h-3.5 w-3.5" /> {label}
            </>
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}
