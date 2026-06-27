import type { RichContentBlock } from '@/shared/types';

export function parseStringArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string' && item.trim()) : [];
  } catch {
    return [];
  }
}

export function parseBioBlocks(bio: string | null | undefined): RichContentBlock[] | null {
  if (!bio) return null;
  try {
    const parsed = JSON.parse(bio);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
