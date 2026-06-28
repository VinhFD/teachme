'use client';

import React from 'react';
import { RichContentBlock } from '@/shared/types';
import { parseRichContent } from '@/shared/utils/richContent';
import { normalizeImageUrl } from '@/lib/shared';
import { useTranslations } from '@/contexts/locale-context';

interface RichContentViewerProps {
  content: RichContentBlock[] | string | any;
  className?: string;
}

export function RichContentViewer({ content, className = '' }: RichContentViewerProps) {
  const t = useTranslations();
  const parseContent = (): RichContentBlock[] => {
    if (!content) {
      return [];
    }
    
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
  };

  const blocks = parseContent();
  
  const validBlocks = blocks.filter(block => {
    if (!block || typeof block !== 'object') {
      return false;
    }
    if (!block.type || !['text', 'image', 'video', 'file'].includes(block.type)) {
      return false;
    }
    return true;
  });

  if (validBlocks.length === 0) {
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
        if (!block || typeof block !== 'object') {
          return null;
        }
        
        const content = typeof block.content === 'string' ? block.content : String(block.content || '');
        
        return (
          <div key={block.id || `block-${index}`} className="rich-content-block">
            {block.type === 'text' && (
              <div className="whitespace-pre-wrap text-blue-700">
                {content}
              </div>
            )}
            
            {block.type === 'image' && content && (
              <div className="my-4">
                <img
                  src={normalizeImageUrl(content)}
                  alt={block.metadata?.alt || 'Post image'}
                  className="max-w-full h-auto rounded-lg shadow-sm"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                {block.metadata?.caption && (
                  <p className="text-sm text-content mt-2 italic text-center">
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
                          <p className="text-sm text-content mt-2 italic text-center">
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
                        className="text-content hover:underline"
                      >
                        {content}
                      </a>
                    </div>
                  );
                })()}
              </div>
            )}
            
            {block.type === 'file' && content && (
              <div className="my-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded">
                      <svg className="w-6 h-6 text-content" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-900">
                        {block.metadata?.caption || t('richContent.attachmentFallback')}
                      </p>
                      <a
                        href={content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-content hover:underline"
                      >
                        {t('common.downloadTitle')}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {!['text', 'image', 'video', 'file'].includes(block.type || '') && (
              <div className="text-content-muted italic text-sm">
                Unknown block type: {block.type || 'undefined'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

