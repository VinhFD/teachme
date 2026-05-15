'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useRichContentUpload } from '@/shared/hooks/useRichContentUpload';
import { RichContentBlock } from '@/shared/types';
import {
  Plus,
  Type,
  Image,
  Video,
  X,
  Edit,
  Trash2,
  GripVertical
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
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="group relative border rounded-lg p-4 bg-white">
      <div className="absolute -left-8 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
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
          placeholder="Nhập nội dung văn bản..."
          autoFocus
        />
      ) : (
        <div className="whitespace-pre-wrap cursor-pointer" onClick={() => setIsEditing(true)}>
          {block.content || (
            <span className="text-gray-400 italic">Nhấp để chỉnh sửa văn bản...</span>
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
  const [url, setUrl] = useState(block.content);
  const [alt, setAlt] = useState(block.metadata?.alt || '');
  const [caption, setCaption] = useState(block.metadata?.caption || '');
  const [uploading, setUploading] = useState(false);
  const { uploadImage } = useRichContentUpload();

  const handleSave = () => {
    console.log('📸 ImageBlock - handleSave called:', {
      blockId: block.id,
      url: url,
      hasUrl: !!url,
      urlLength: url?.length || 0,
    });
    const updatedBlock = {
      ...block,
      content: url,
      metadata: {
        ...block.metadata,
        alt,
        caption
      }
    };
    console.log('📸 ImageBlock - Calling onUpdate with:', {
      blockId: updatedBlock.id,
      type: updatedBlock.type,
      content: updatedBlock.content,
      hasContent: !!updatedBlock.content,
    });
    onUpdate(updatedBlock);
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      console.log('📸 ImageBlock - Starting upload:', {
        blockId: block.id,
        fileName: file.name,
        fileSize: file.size,
      });
      const normalizedUrl = await uploadImage(file);
      console.log('📸 ImageBlock - Upload successful:', {
        blockId: block.id,
        normalizedUrl,
        urlState: url,
      });
      
      // Update URL state
      setUrl(normalizedUrl);
      
      // IMPORTANT: Call onUpdate directly with the new URL instead of using handleSave()
      // This avoids the async state update issue where handleSave() might use old url state
      console.log('📸 ImageBlock - Calling onUpdate directly with URL:', normalizedUrl);
      onUpdate({
        ...block,
        content: normalizedUrl, // Use the new URL directly, not from state
        metadata: {
          ...block.metadata,
          alt,
          caption
        }
      });
    } catch (error: any) {
      console.error('❌ ImageBlock - Upload error:', error);
      alert(error.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="group relative border rounded-lg p-4 bg-white">
      <div className="absolute -left-8 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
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
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload ảnh hoặc nhập URL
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
                  <span className="text-sm text-gray-600">Đang upload...</span>
                </div>
              ) : (
                <React.Fragment key="upload-placeholder">
                  <Image className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Kéo thả ảnh vào đây hoặc click để chọn</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF tối đa 10MB</p>
                </React.Fragment>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hoặc nhập URL hình ảnh
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://example.com/image.jpg hoặc /uploads/image.jpg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Alt text
          </label>
          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Mô tả hình ảnh"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Caption
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Chú thích hình ảnh"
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
              <p className="text-sm text-gray-600 mt-2 italic">{caption}</p>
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
        <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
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
          <label className="block text-sm font-medium text-gray-700 mb-1">
            URL video (YouTube, Vimeo)
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Caption
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={handleSave}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Chú thích video"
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
              <p className="text-sm text-gray-600 mt-2 italic">{caption}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function RichContentEditor({ value = [], onChange, placeholder, label = 'Nội dung bài viết' }: RichContentEditorProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const addBlock = (type: 'text' | 'image' | 'video') => {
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
      console.log('📝 RichContentEditor - updateBlock:', {
        index,
        blockId: updatedBlock.id,
        blockType: updatedBlock.type,
        blockContent: updatedBlock.content,
        hasContent: !!updatedBlock.content,
        contentLength: updatedBlock.content?.length || 0,
      });
      newBlocks[index] = updatedBlock;
      console.log('📝 RichContentEditor - Calling onChange with updated blocks:', {
        totalBlocks: newBlocks.length,
        imageBlocks: newBlocks.filter(b => b.type === 'image').map(b => ({
          id: b.id,
          content: b.content,
          hasContent: !!b.content,
        })),
      });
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
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="flex space-x-2">
          <Button
            type="button"
            onClick={() => addBlock('text')}
            size="sm"
            variant="outline"
            className="flex items-center"
          >
            <Type className="w-4 h-4 mr-1" />
            Thêm Text
          </Button>
          <Button
            type="button"
            onClick={() => addBlock('image')}
            size="sm"
            variant="outline"
            className="flex items-center"
          >
            <Image className="w-4 h-4 mr-1" />
            Thêm Ảnh
          </Button>
          <Button
            type="button"
            onClick={() => addBlock('video')}
            size="sm"
            variant="outline"
            className="flex items-center"
          >
            <Video className="w-4 h-4 mr-1" />
            Thêm Video
          </Button>
        </div>
      </div>

      <div className="min-h-[200px] border-2 border-dashed border-gray-300 rounded-lg p-4">
        {!value || !Array.isArray(value) || value.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="mb-4">
              <Plus className="w-12 h-12 mx-auto text-gray-400" />
            </div>
            <p className="text-lg font-medium">Chưa có nội dung</p>
            <p className="text-sm">Thêm text, hình ảnh, hoặc video để tạo nội dung chi tiết</p>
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
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        Kéo thả để sắp xếp thứ tự các khối nội dung. Mỗi khối có thể chỉnh sửa riêng biệt.
      </p>
    </div>
  );
}

