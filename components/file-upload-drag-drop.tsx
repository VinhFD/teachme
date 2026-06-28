'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslations } from '@/contexts/locale-context';

interface FileUploadDragDropProps {
  uploadType: 'file' | 'image';
  accept?: string;
  maxSizeMB?: number;
  onUploadSuccess: (url: string, filename: string, size?: number, mimetype?: string) => void;
  onUploadError?: (error: string) => void;
  className?: string;
  children?: React.ReactNode;
}

export function FileUploadDragDrop({
  uploadType,
  accept = '*/*',
  maxSizeMB = 10,
  onUploadSuccess,
  onUploadError,
  className = '',
  children,
}: FileUploadDragDropProps) {
  const t = useTranslations();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxSizeBytes) {
        const error = t('fileUpload.sizeExceeded', { size: maxSizeMB });
        toast.error(error);
        onUploadError?.(error);
        return;
      }

      if (uploadType === 'image' && !file.type.startsWith('image/')) {
        const error = t('fileUpload.imageRequired');
        toast.error(error);
        onUploadError?.(error);
        return;
      }

      setUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', uploadType);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(t('fileUpload.failed'));
        }

        const data = await response.json();
        onUploadSuccess(data.url, file.name, file.size, file.type);
        toast.success(t('fileUpload.success'));
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : t('fileUpload.failed');
        toast.error(errorMessage);
        onUploadError?.(errorMessage);
      } finally {
        setUploading(false);
      }
    },
    [uploadType, maxSizeMB, onUploadSuccess, onUploadError, t]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [handleFile]
  );

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div
      className={`
        relative border-2 border-dashed rounded-lg transition-colors
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
        ${uploading ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        ${className}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileInput}
        className="hidden"
      />

      {uploading ? (
        <div className="flex flex-col items-center justify-center p-6">
          <Loader2 className="w-8 h-8 text-content-muted animate-spin mb-2" />
          <p className="text-sm text-gray-600">{t('fileUpload.uploading')}</p>
        </div>
      ) : (
        children || (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
            <p className="text-sm font-medium text-gray-700">{t('fileUpload.clickOrDrag')}</p>
            <p className="text-xs text-gray-500 mt-1">{t('fileUpload.maxSize', { size: maxSizeMB })}</p>
          </div>
        )
      )}
    </div>
  );
}
