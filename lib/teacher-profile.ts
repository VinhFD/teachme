import { parseLocalizedStringArray, parseLocalizedString } from '@/lib/i18n/localized-json-array';
import type { RichContentBlock } from '@/shared/types';

export function parseStringArray(
  value: string | null | undefined,
  locale: import('@/lib/i18n/types').Locale = 'en'
): string[] {
  return parseLocalizedStringArray(value, locale);
}

export { parseLocalizedString };

export function parseBioBlocks(
  bio: string | null | undefined,
  locale: Locale = 'en'
): RichContentBlock[] | null {
  if (!bio) return null;
  try {
    const parsed = JSON.parse(bio) as RichContentBlock[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      const localized = parsed.filter(
        (block) => !block.locale || block.locale === locale
      );
      if (localized.length > 0) return localized;
      return parsed;
    }
  } catch {
    // fall through to plain text
  }
  return [
    {
      id: 'bio-text',
      type: 'text',
      content: bio,
      metadata: {},
    },
  ];
}

export function getVideoEmbedUrl(url: string): string | null {
  if (!url) return null;
  const youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}
