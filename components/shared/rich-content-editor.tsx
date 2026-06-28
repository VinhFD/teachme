'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRichContentUpload } from '@/shared/hooks/useRichContentUpload';
import { RichContentBlock } from '@/shared/types';
import { useTranslations } from '@/contexts/locale-context';
import {
  Plus,
  Type,
  Image,
  Video,
  X,
  Edit,
  Trash2,
  GripVertical,
  Paperclip,
  File
} from 'lucide-react';

interface RichContentEditorProps {
  value: RichContentBlock[];
  onChange: (blocks: RichContentBlock[]) => void;
  placeholder?: string;
  label?: string;
}

function TextBlock({ block, onUpdate, onDelete }: {
  block: RichContentBlock;
  onUpdate: (block: RichContentBlock) => void;
  onDelete: () => void;
}) {
  const t = useTranslations();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="group relative border rounded-lg p-4 bg-white">
      <div className="absolute -left-8 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-content-subtle cursor-move" />
      </div>

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
        <Button
          onClick={() => setIsEditing(!isEditing)}
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0"
        >
          <Edit className="w-3 h-3" />
        </Button>
        <Button
          onClick={onDelete}
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      {isEditing ? (
        <textarea
          value={block.content}
          onChange={(e) => onUpdate({ ...block, content: e.target.value })}
          onBlur={() => setIsEditing(false)}
          className="w-full min-h-[100px] border-none outline-none resize-none bg-transparent"
          placeholder={t('richContent.textPlaceholder')}
          autoFocus
        />
      ) : (
        <div className="whitespace-pre-wrap cursor-pointer" onClick={() => setIsEditing(true)}>
          {block.content || (
            <span className="text-content-subtle italic">{t('richContent.clickToEdit')}</span>
          )}
        </div>
      )}
    </div>
  );
}

function ImageBlock({ block, onUpdate, onDelete }: {
  block: RichContentBlock;
  onUpdate: (block: RichContentBlock) => void;
  onDelete: () => void;
}) {
  const t = useTranslations();
  const [url, setUrl] = useState(block.content);
  const [alt, setAlt] = useState(block.metadata?.alt || '');
  const [caption, setCaption] = useState(block.metadata?.caption || '');
  const [uploading, setUploading] = useState(false);
  const { uploadImage } = useRichContentUpload();

  const handleSave = () => {
    const updatedBlock = {
      ...block,
      content: url,
      metadata: {
        ...block.metadata,
        alt,
        caption
      }
    };
    onUpdate(updatedBlock);
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const normalizedUrl = await uploadImage(file);
      setUrl(normalizedUrl);
      onUpdate({
        ...block,
        content: normalizedUrl,
        metadata: {
          ...block.metadata,
          alt,
          caption
        }
      });
    } catch (error: any) {
      alert(error.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="group relative border rounded-lg p-4 bg-white">
      <div className="absolute -left-8 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-content-subtle cursor-move" />
      </div>

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          onClick={onDelete}
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      <div className="space-y-3">
        {/* Upload Section */}
        <div>
          <label className="block text-sm font-medium text-blue-700 mb-2">
            {t('richContent.uploadOrUrl')}
          </label>
          <div className="space-y-2">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
              }}
              onDragLeave={(e) => {
                e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith('image/')) {
                  handleFileUpload(file);
                }
              }}
              className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 transition-colors"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = (e: any) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                };
                input.click();
              }}
            >
              {uploading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-content">{t('fileUpload.uploading')}</span>
                </div>
              ) : (
                <>
                  <Image className="w-8 h-8 text-content-subtle mx-auto mb-2" />
                  <p className="text-sm text-content">{t('richContent.imageDropHint')}</p>
                  <p className="text-xs text-content-muted mt-1">{t('richContent.imageFormats')}</p>
                </>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            {t('richContent.uploadOrUrl')}
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('richContent.imageUrlPlaceholder')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Alt
          </label>
          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('richContent.imageAltPlaceholder')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Caption
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('richContent.imageCaptionPlaceholder')}
          />
        </div>

        {url && (
          <div className="mt-3">
            <img
              src={url}
              alt={alt || 'Preview'}
              className="max-w-full h-auto rounded-lg shadow-sm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            {caption && (
              <p className="text-sm text-content mt-2 italic">{caption}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function VideoBlock({ block, onUpdate, onDelete }: {
  block: RichContentBlock;
  onUpdate: (block: RichContentBlock) => void;
  onDelete: () => void;
}) {
  const t = useTranslations();
  const [url, setUrl] = useState(block.content);
  const [caption, setCaption] = useState(block.metadata?.caption || '');

  const handleSave = () => {
    onUpdate({
      ...block,
      content: url,
      metadata: {
        ...block.metadata,
        caption
      }
    });
  };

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

  const videoInfo = getVideoId(url);

  return (
    <div className="group relative border rounded-lg p-4 bg-white">
      <div className="absolute -left-8 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-content-subtle cursor-move" />
      </div>

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          onClick={onDelete}
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            {t('richContent.uploadOrUrl')}
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Caption
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('richContent.videoCaptionPlaceholder')}
          />
        </div>

        {videoInfo && (
          <div className="mt-3">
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
            {caption && (
              <p className="text-sm text-content mt-2 italic">{caption}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FileBlock({ block, onUpdate, onDelete }: {
  block: RichContentBlock;
  onUpdate: (block: RichContentBlock) => void;
  onDelete: () => void;
}) {
  const t = useTranslations();
  const [url, setUrl] = useState(block.content);
  const [fileName, setFileName] = useState(block.metadata?.caption || '');
  const [uploading, setUploading] = useState(false);
  const { uploadImage } = useRichContentUpload();

  const handleSave = () => {
    onUpdate({
      ...block,
      content: url,
      metadata: {
        ...block.metadata,
        caption: fileName
      }
    });
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'file');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      setUrl(data.url);
      setFileName(file.name);
      onUpdate({
        ...block,
        content: data.url,
        metadata: {
          ...block.metadata,
          caption: file.name
        }
      });
    } catch (error: any) {
      alert(error.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="group relative border rounded-lg p-4 bg-white">
      <div className="absolute -left-8 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-content-subtle cursor-move" />
      </div>

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          onClick={onDelete}
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-blue-700 mb-2">
            {t('richContent.uploadOrUrl')}
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
              const file = e.dataTransfer.files[0];
              if (file) {
                handleFileUpload(file);
              }
            }}
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 transition-colors"
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.onchange = (e: any) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              };
              input.click();
            }}
          >
            {uploading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span className="text-sm text-content">{t('fileUpload.uploading')}</span>
              </div>
            ) : (
              <>
                <Paperclip className="w-8 h-8 text-content-subtle mx-auto mb-2" />
                <p className="text-sm text-content">{t('richContent.fileDropHint')}</p>
                <p className="text-xs text-content-muted mt-1">{t('richContent.fileFormats')}</p>
              </>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            {t('richContent.uploadOrUrl')}
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://example.com/file.pdf"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            {t('richContent.addFile')}
          </label>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('richContent.fileNamePlaceholder')}
          />
        </div>

        {url && (
          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <File className="w-5 h-5 text-content" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">{fileName || t('richContent.attachmentFallback')}</p>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-content hover:underline"
                >
                  {url}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function RichContentEditor({
  value = [],
  onChange,
  placeholder,
  label,
}: RichContentEditorProps) {
  const t = useTranslations();
  const resolvedLabel = label ?? t('richContent.defaultLabel');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const addBlock = (type: 'text' | 'image' | 'video' | 'file') => {
    const currentBlocks = Array.isArray(value) ? value : [];
    const newBlock: RichContentBlock = {
      id: `block-${Date.now()}-${Math.random()}`,
      type,
      content: '',
      metadata: {}
    };
    onChange([...currentBlocks, newBlock]);
  };

  const updateBlock = (index: number, updatedBlock: RichContentBlock) => {
    const currentBlocks = Array.isArray(value) ? value : [];
    const newBlocks = [...currentBlocks];
    if (index >= 0 && index < newBlocks.length) {
      newBlocks[index] = updatedBlock;
      onChange(newBlocks);
    }
  };

  const deleteBlock = (index: number) => {
    const currentBlocks = Array.isArray(value) ? value : [];
    const newBlocks = currentBlocks.filter((_, i) => i !== index);
    onChange(newBlocks);
  };

  const moveBlock = (fromIndex: number, toIndex: number) => {
    const currentBlocks = Array.isArray(value) ? value : [];
    const newBlocks = [...currentBlocks];
    const [movedBlock] = newBlocks.splice(fromIndex, 1);
    newBlocks.splice(toIndex, 0, movedBlock);
    onChange(newBlocks);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    moveBlock(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-blue-700">
          {resolvedLabel}
        </label>
        <div className="flex space-x-2">
          <Button
            type="button"
            onClick={() => addBlock('text')}
            size="sm"
            variant="outline"
            className="flex items-center text-blue-700 hover:text-blue-800"
          >
            <Type className="w-4 h-4 mr-1" />
            {t('richContent.addText')}
          </Button>
          <Button
            type="button"
            onClick={() => addBlock('image')}
            size="sm"
            variant="outline"
            className="flex items-center text-blue-700 hover:text-blue-800"
          >
            <Image className="w-4 h-4 mr-1" />
            {t('richContent.addImage')}
          </Button>
          <Button
            type="button"
            onClick={() => addBlock('video')}
            size="sm"
            variant="outline"
            className="flex items-center text-blue-700 hover:text-blue-800"
          >
            <Video className="w-4 h-4 mr-1" />
            {t('richContent.addVideo')}
          </Button>
          <Button
            type="button"
            onClick={() => addBlock('file')}
            size="sm"
            variant="outline"
            className="flex items-center text-blue-700 hover:text-blue-800"
          >
            <Paperclip className="w-4 h-4 mr-1" />
            {t('richContent.addFile')}
          </Button>
        </div>
      </div>

      <div className="min-h-[200px] border-2 border-dashed border-gray-300 rounded-lg p-4">
        {!value || !Array.isArray(value) || value.length === 0 ? (
          <div className="text-center py-8 text-content-muted">
            <div className="mb-4">
              <Plus className="w-12 h-12 mx-auto text-content-subtle" />
            </div>
            <p className="text-lg font-medium">{t('richContent.emptyTitle')}</p>
            <p className="text-sm">{t('richContent.emptyDescription')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {value.map((block, index) => (
              <div
                key={block.id || `block-${index}`}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className="relative pl-8"
              >
                {block.type === 'text' && (
                  <TextBlock
                    block={block}
                    onUpdate={(updatedBlock) => updateBlock(index, updatedBlock)}
                    onDelete={() => deleteBlock(index)}
                  />
                )}
                {block.type === 'image' && (
                  <ImageBlock
                    block={block}
                    onUpdate={(updatedBlock) => updateBlock(index, updatedBlock)}
                    onDelete={() => deleteBlock(index)}
                  />
                )}
                {block.type === 'video' && (
                  <VideoBlock
                    block={block}
                    onUpdate={(updatedBlock) => updateBlock(index, updatedBlock)}
                    onDelete={() => deleteBlock(index)}
                  />
                )}
                {block.type === 'file' && (
                  <FileBlock
                    block={block}
                    onUpdate={(updatedBlock) => updateBlock(index, updatedBlock)}
                    onDelete={() => deleteBlock(index)}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-content-muted">
        {t('richContent.emptyHint')}
      </p>
    </div>
  );
}

