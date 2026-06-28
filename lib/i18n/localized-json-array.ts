import type { Locale } from '@/lib/i18n/types';
import { translateText } from '@/lib/translation/translate-text';

type LocalizedArrays = Partial<Record<Locale, string[]>>;

function filterStrings(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  return items.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

/** Parse JSON string[] or { en: string[], vi: string[] } for locale-aware lists. */
export function parseLocalizedStringArray(
  value: string | null | undefined,
  locale: Locale
): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as string[] | LocalizedArrays;
    if (Array.isArray(parsed)) return filterStrings(parsed);
    if (parsed && typeof parsed === 'object') {
      const localized = filterStrings(parsed[locale]);
      if (localized.length > 0) return localized;
      return filterStrings(parsed.en ?? parsed.vi);
    }
  } catch {
    // fall through
  }
  return [];
}

export function stringifyLocalizedArray(en: string[], vi: string[]): string {
  return JSON.stringify({ en, vi });
}

type LocalizedString = Partial<Record<Locale, string>>;

export function parseLocalizedString(
  value: string | null | undefined,
  locale: Locale
): string | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as LocalizedString;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed[locale] ?? parsed.en ?? parsed.vi ?? null;
    }
  } catch {
    // plain string
  }
  return value;
}

export async function buildLocalizedStringField(en: string): Promise<string> {
  let vi = en;
  try {
    vi = await translateText(en, 'en', 'vi');
  } catch {
    vi = en;
  }
  return JSON.stringify({ en, vi });
}
