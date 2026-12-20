// Fecha y hora: 2026-12-19 15:46:00-04:00
// Compresión client-side a WebP antes de subir imágenes desde celular a Supabase Storage.

export interface OptimizedImageResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  fileName: string;
}

export async function optimizeImageToWebP(
  file: File,
  options: { maxSize?: number; quality?: number } = {}
): Promise<OptimizedImageResult> {
  const maxSize = options.maxSize ?? 1200;
  const quality = options.quality ?? 0.82;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Tu navegador no permite procesar imágenes.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Error al comprimir la imagen a WebP.'));
        },
        'image/webp',
        quality
      );
    });

    const dataUrl = canvas.toDataURL('image/webp', quality);
    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
    return {
      blob,
      dataUrl,
      width,
      height,
      fileName: `${baseName || 'oliva'}-${Date.now()}.webp`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
