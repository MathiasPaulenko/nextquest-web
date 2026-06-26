import { Injectable } from '@nestjs/common';

@Injectable()
export class TranslationService {
  async translateToSpanish(text: string | null): Promise<string | null> {
    if (!text || text.trim().length === 0) return null;

    try {
      const encoded = encodeURIComponent(text);
      const url = `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|es`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });

      if (!res.ok) {
        console.warn(`[TranslationService] MyMemory responded ${res.status}, falling back to original`);
        return null;
      }

      const json = await res.json() as { responseData?: { translatedText?: string } };
      const translated = json.responseData?.translatedText;

      if (!translated || translated === text) return null;

      return translated;
    } catch (err) {
      console.warn('[TranslationService] Translation failed:', err);
      return null;
    }
  }
}
