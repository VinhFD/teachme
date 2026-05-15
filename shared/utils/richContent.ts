import { RichContentBlock } from '@/shared/types';

export function parseRichContent(content: RichContentBlock[] | string | undefined | null): RichContentBlock[] {
  if (!content) return [];
  
  if (Array.isArray(content)) {
    return content;
  }
  
  if (typeof content === 'string') {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return [{
        id: `block-${Date.now()}`,
        type: 'text' as const,
        content: content,
      }];
    } catch {
      return [{
        id: `block-${Date.now()}`,
        type: 'text' as const,
        content: content,
      }];
    }
  }
  
  return [];
}

export function extractRichContentPreview(
  content: RichContentBlock[] | string | undefined | null,
  maxTextLength: number = 150
): { textPreview: string | null; firstMedia: RichContentBlock | null } {
  const blocks = parseRichContent(content);
  
  let textPreview: string | null = null;
  let firstMedia: RichContentBlock | null = null;
  
  for (const block of blocks) {
    if (!firstMedia && (block.type === 'image' || block.type === 'video')) {
      firstMedia = block;
    }
    
    if (!textPreview && block.type === 'text' && block.content) {
      textPreview = block.content.substring(0, maxTextLength);
      if (block.content.length > maxTextLength) {
        textPreview += '...';
      }
    }
    
    if (textPreview && firstMedia) break;
  }
  
  return { textPreview, firstMedia };
}

