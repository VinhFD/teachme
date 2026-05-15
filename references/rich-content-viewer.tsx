'use client';

import React from 'react';
import { RichContentBlock } from '@/shared/types';
import { normalizeImageUrl } from '@/lib/shared';

interface RichContentViewerProps {
  content: RichContentBlock[] | string | any;
  className?: string;
}

export function RichContentViewer({ content, className = '' }: RichContentViewerProps) {
  // Parse content - can be string, array, or already parsed
  const parseContent = (): RichContentBlock[] => {
    if (!content) {
      console.log('📭 RichContentViewer: No content provided');
      return [];
    }
    
    // If already an array
    if (Array.isArray(content)) {
      console.log('✅ RichContentViewer: Content is already an array:', content);
      return content;
    }
    
    // If string, try to parse as JSON
    if (typeof content === 'string') {
      try {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          console.log('✅ RichContentViewer: Parsed content as array:', parsed);
          return parsed;
        }
        // If not array, treat as plain text
        console.log('⚠️ RichContentViewer: Parsed content is not an array, treating as text');
        return [{
          id: `block-${Date.now()}`,
          type: 'text' as const,
          content: content,
        }];
      } catch {
        // If parse fails, treat as plain text
        console.log('⚠️ RichContentViewer: Failed to parse content, treating as plain text');
        return [{
          id: `block-${Date.now()}`,
          type: 'text' as const,
          content: content,
        }];
      }
    }
    
    console.log('⚠️ RichContentViewer: Unknown content type:', typeof content);
    return [];
  };

  const blocks = parseContent();
  
  // Filter out invalid blocks
  const validBlocks = blocks.filter(block => {
    if (!block || typeof block !== 'object') {
      console.warn('⚠️ Invalid block filtered out:', block);
      return false;
    }
    if (!block.type || !['text', 'image', 'video'].includes(block.type)) {
      console.warn('⚠️ Block with invalid type filtered out:', block);
      return false;
    }
    return true;
  });
  
  // Debug: Log image blocks
  const imageBlocks = validBlocks.filter(b => b.type === 'image');
  if (imageBlocks.length > 0) {
    console.log('🖼️ RichContentViewer: Found image blocks:', imageBlocks);
  }

  if (validBlocks.length === 0) {
    console.log('📭 RichContentViewer: No valid blocks to render');
    return null;
  }

  const getVideoId = (url: string) => {
    const patterns = {
      youtube: /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/,
      vimeo: /vimeo\.com\/(\d+)/,
    };

    for (const [platform, pattern] of Object.entries(patterns)) {
      const match = url.match(pattern);
      if (match) {
        return { platform, id: match[1] };
      }
    }
    return null;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {validBlocks.map((block, index) => {
        // Validate block structure
        if (!block || typeof block !== 'object') {
          console.warn('⚠️ Invalid block:', block);
          return null;
        }
        
        // Ensure content is a string
        const content = typeof block.content === 'string' ? block.content : String(block.content || '');
        
        return (
          <div key={block.id || `block-${index}`} className="rich-content-block">
            {block.type === 'text' && (
              <div className="whitespace-pre-wrap text-gray-700">
                {content}
              </div>
            )}
            
            {block.type === 'image' && content && (
            <div className="my-4">
              {(() => {
                const imageUrl = normalizeImageUrl(content);
                console.log('🖼️ Rendering image:', {
                  original: content,
                  normalized: imageUrl,
                  alt: block.metadata?.alt,
                });
                return (
                  <img
                    src={imageUrl}
                    alt={block.metadata?.alt || 'Post image'}
                    className="max-w-full h-auto rounded-lg shadow-sm"
                    onError={(e) => {
                      console.error('❌ Image load error:', {
                        url: imageUrl,
                        original: content,
                      });
                      e.currentTarget.style.display = 'none';
                    }}
                    onLoad={() => {
                      console.log('✅ Image loaded successfully:', imageUrl);
                    }}
                  />
                );
              })()}
              {block.metadata?.caption && (
                <p className="text-sm text-gray-600 mt-2 italic text-center">
                  {block.metadata.caption}
                </p>
              )}
            </div>
          )}
          
          {block.type === 'video' && content && (
            <div className="my-4">
              {(() => {
                const videoInfo = getVideoId(content);
                if (videoInfo) {
                  return (
                    <>
                      <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                        {videoInfo.platform === 'youtube' && (
                          <iframe
                            src={`https://www.youtube.com/embed/${videoInfo.id}`}
                            className="w-full h-full"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        )}
                        {videoInfo.platform === 'vimeo' && (
                          <iframe
                            src={`https://player.vimeo.com/video/${videoInfo.id}`}
                            className="w-full h-full"
                            frameBorder="0"
                            allow="autoplay; fullscreen; picture-in-picture"
                            allowFullScreen
                          />
                        )}
                      </div>
                      {block.metadata?.caption && (
                        <p className="text-sm text-gray-600 mt-2 italic text-center">
                          {block.metadata.caption}
                        </p>
                      )}
                    </>
                  );
                }
                return (
                  <div className="p-4 bg-gray-100 rounded-lg">
                    <a
                      href={content}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {content}
                    </a>
                  </div>
                );
              })()}
            </div>
          )}
          
          {!['text', 'image', 'video'].includes(block.type || '') && (
            <div className="text-gray-500 italic text-sm">
              Unknown block type: {block.type || 'undefined'}
            </div>
          )}
        </div>
      );
      })}
    </div>
  );
}

