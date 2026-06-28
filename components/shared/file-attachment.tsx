'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Paperclip, X, File, FileText, Image as ImageIcon, FileIcon, Loader2, Download } from 'lucide-react';
import { FileUploadDragDrop } from '@/components/file-upload-drag-drop';
import toast from 'react-hot-toast';
import { AttachedFile } from '@/shared/types';

interface FileAttachmentProps {
  files?: AttachedFile[];
  onFilesChange: (files: AttachedFile[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
  className?: string;
  label?: string;
}

const getFileIcon = (mimetype?: string) => {
  if (!mimetype) return <FileIcon className="w-5 h-5" />;
  
  if (mimetype.startsWith('image/')) {
    return <ImageIcon className="w-5 h-5 text-content-muted" />;
  }
  if (mimetype.includes('pdf')) {
    return <FileText className="w-5 h-5 text-red-500" />;
  }
  if (mimetype.includes('word') || mimetype.includes('document')) {
    return <FileText className="w-5 h-5 text-content" />;
  }
  return <FileIcon className="w-5 h-5 text-content-muted" />;
};

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '';
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export function FileAttachment({
  files = [],
  onFilesChange,
  maxFiles = 10,
  maxSizeMB = 10,
  accept = '*/*',
  className = '',
  label = 'Attach Files'
}: FileAttachmentProps) {
  const [uploading, setUploading] = useState(false);

  // Ensure files is always an array
  const filesArray = Array.isArray(files) ? files : [];

  const handleFileUpload = async (url: string, filename: string, size?: number, mimetype?: string) => {
    if (filesArray.length >= maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return;
    }

    const newFile: AttachedFile = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      url,
      filename,
      size,
      mimetype,
    };

    const updatedFiles = [...filesArray, newFile];
    onFilesChange(updatedFiles);
  };

  const handleRemoveFile = (fileId: string) => {
    onFilesChange(filesArray.filter(f => f.id !== fileId));
  };

  const handleDownload = (file: AttachedFile) => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const link = document.createElement('a');
    link.href = file.url.startsWith('http') ? file.url : `${baseUrl.replace('/api/v1', '')}${file.url}`;
    link.download = file.filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-blue-700 mb-2">
        {label}
        {maxFiles > 0 && (
          <span className="text-content-muted text-xs ml-1">
            ({filesArray.length}/{maxFiles})
          </span>
        )}
      </label>

      {/* Upload Area */}
      {filesArray.length < maxFiles && (
        <div className="mb-4">
          <FileUploadDragDrop
            uploadType="file"
            accept={accept}
            maxSizeMB={maxSizeMB}
            onUploadSuccess={handleFileUpload}
            onUploadError={(error) => {
              toast.error(error);
            }}
            className="min-h-[100px]"
          >
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <Paperclip className="w-8 h-8 text-content-subtle mb-2" />
              <p className="text-sm font-medium text-blue-700">
                Click to attach files or drag and drop
              </p>
              <p className="text-xs text-content-muted mt-1">
                Max {maxSizeMB}MB per file • {maxFiles - filesArray.length} file{maxFiles - filesArray.length !== 1 ? 's' : ''} remaining
              </p>
            </div>
          </FileUploadDragDrop>
        </div>
      )}

      {/* Files List */}
      {filesArray.length > 0 && (
        <div className="space-y-2">
          {filesArray.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                {getFileIcon(file.mimetype)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-blue-900 truncate">
                    {file.filename}
                  </p>
                  {file.size && (
                    <p className="text-xs text-content-muted">
                      {formatFileSize(file.size)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleDownload(file)}
                  className="p-1.5 text-blue-700 hover:text-blue-800 transition-colors"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleRemoveFile(file.id)}
                  className="p-1.5 text-content hover:text-red-600 transition-colors"
                  title="Remove"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {filesArray.length === 0 && (
        <div className="text-center py-4 text-content-muted text-sm">
          No files attached
        </div>
      )}
    </div>
  );
}

