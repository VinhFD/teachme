import type { Locale } from '@/lib/i18n/types';
import { translateText } from './translate-text';

export function richTextBlock(content: string, locale?: Locale) {
  return [{ type: 'text' as const, content, ...(locale ? { locale } : {}) }];
}

export function richText(content: string) {
  return JSON.stringify(richTextBlock(content));
}

/** Store EN + VI text blocks in one JSON field (teacher bio, etc.). */
export async function bilingualRichText(en: string): Promise<string> {
  let vi = en;
  try {
    vi = await translateText(en, 'en', 'vi');
  } catch {
    vi = en;
  }
  return JSON.stringify([
    { type: 'text', content: en, locale: 'en' },
    { type: 'text', content: vi, locale: 'vi' },
  ]);
}

export async function translateStringList(items: string[]): Promise<string[]> {
  const translated: string[] = [];
  for (const item of items) {
    try {
      translated.push(await translateText(item, 'en', 'vi'));
      await new Promise((r) => setTimeout(r, 150));
    } catch {
      translated.push(item);
    }
  }
  return translated;
}
