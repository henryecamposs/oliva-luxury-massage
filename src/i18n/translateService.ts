// Fecha y hora: 2026-12-19 23:22:00-04:00
// Servicio de traducción gratuita ES -> EN usando MyMemory Translation API.
// Divide textos largos (como artículos Markdown) en bloques <= 420 caracteres para no exceder límites.

const MYMEMORY_ENDPOINT = 'https://api.mymemory.translated.net/get';

async function translateChunk(chunk: string, from = 'es', to = 'en'): Promise<string> {
  const trimmed = chunk.trim();
  if (!trimmed) return chunk;
  const url = `${MYMEMORY_ENDPOINT}?q=${encodeURIComponent(trimmed)}&langpair=${from}|${to}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`No se pudo conectar con el traductor (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as {
    responseData?: { translatedText?: string };
    responseStatus?: number;
  };
  const translated = data?.responseData?.translatedText;
  if (!translated) return chunk;
  return translated;
}

export async function translateTextToEnglish(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return '';

  // Dividir por saltos de línea para preservar estructura Markdown
  const lines = clean.split('\n');
  const output: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      output.push('');
      continue;
    }

    // Preservar prefijos Markdown (##, ###, -, *)
    const prefixMatch = trimmed.match(/^(#{1,4}\s+|[-*]\s+)/);
    const prefix = prefixMatch ? prefixMatch[0] : '';
    const body = prefix ? trimmed.slice(prefix.length) : trimmed;

    if (body.length <= 420) {
      const translated = await translateChunk(body, 'es', 'en');
      output.push(`${prefix}${translated}`);
    } else {
      // Dividir por oraciones si una línea es muy larga
      const parts = body.match(/[^.!?]+[.!?]*\s*/g) ?? [body];
      let acc = '';
      const translatedParts: string[] = [];
      for (const part of parts) {
        if ((acc + part).length > 420 && acc) {
          translatedParts.push(await translateChunk(acc, 'es', 'en'));
          acc = part;
        } else {
          acc += part;
        }
      }
      if (acc.trim()) {
        translatedParts.push(await translateChunk(acc, 'es', 'en'));
      }
      output.push(`${prefix}${translatedParts.join(' ')}`);
    }
  }

  return output.join('\n');
}
