'use client';

import React from 'react';
import { RichContentBlock } from '@/shared/types';
import { parseRichContent, extractRichContentPreview } from '@/shared/utils/richContent';
import { normalizeImageUrl } from '@/lib/shared';

interface RichContentPreviewProps {
  content: RichContentBlock[] | string | undefined | null;
  maxTextLength?: number;
  className?: string;
}

/**
 * RichContentPreview - Display a short preview of rich content
 * Shows: First ~150 chars of text + first image/video only
 * Used in card views for posts, campaigns, events, etc.
 */
export function RichContentPreview({ 
  content, 
  maxTextLength = 150,
  className = '' 
}: RichContentPreviewProps) {
  const { textPreview, firstMedia } = extractRichContentPreview(content);
  
  // If no content at all
  if (!textPreview && !firstMedia) {
    return null;
  }
  
  return (
    <div className={`rich-content-preview ${className}`}>
      {/* Text Preview - Only from first text block, max 150 chars */}
      {textPreview && (
        <div className="text-sm text-gray-600 mb-2 line-clamp-2">
          {textPreview}
        </div>
      )}
      
      {/* First Media (Image or Video) - Only one */}
      {firstMedia && (
        <div className={textPreview ? 'mt-2' : ''}>
          {firstMedia.type === 'image' && firstMedia.content && (
            <div className="relative w-full h-40 rounded-lg overflow-hidden bg-gray-100">
              <img
                src={normalizeImageUrl(firstMedia.content)}
                alt={firstMedia.metadata?.alt || 'Preview image'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Hide image on error
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
          
          {firstMedia.type === 'video' && firstMedia.content && (
            <div className="relative w-full h-40 rounded-lg overflow-hidden bg-gray-100">
              {/* Extract YouTube video ID */}
              {firstMedia.content.includes('youtube.com') || firstMedia.content.includes('youtu.be') ? (
                <iframe
                  src={firstMedia.content.includes('embed') 
                    ? firstMedia.content 
                    : firstMedia.content.replace(/youtube.com\/watch\?v=/, 'youtube.com/embed/').replace(/youtu.be\//, 'youtube.com/embed/')
                  }
                  className="w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={firstMedia.metadata?.caption || 'Video preview'}
                />
              ) : (
                <video
                  src={firstMedia.content}
                  className="w-full h-full object-cover"
                  controls={false}
                  muted
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

