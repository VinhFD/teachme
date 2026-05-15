import type { Locale } from '@/lib/i18n/types';
import type { RichContentBlock } from '@/shared/types';
import { translateText } from './translate-text';

export async function translateRichContentJson(
  json: string | null | undefined,
  from: Locale,
  to: Locale
): Promise<string | null> {
  if (!json?.trim()) return json ?? null;
  try {
    const blocks = JSON.parse(json) as RichContentBlock[];
    if (!Array.isArray(blocks)) return json;
    const translated = await Promise.all(
      blocks.map(async (block) => {
        const next = { ...block };
        if (block.type === 'text' && block.content) {
          next.content = await translateText(block.content, from, to);
        }
        if (block.metadata?.alt) {
          next.metadata = {
            ...block.metadata,
            alt: await translateText(block.metadata.alt, from, to),
          };
        }
        if (block.metadata?.caption) {
          next.metadata = {
            ...next.metadata,
            caption: await translateText(block.metadata.caption, from, to),
          };
        }
        return next;
      })
    );
    return JSON.stringify(translated);
  } catch {
    return translateText(json, from, to);
  }
}
