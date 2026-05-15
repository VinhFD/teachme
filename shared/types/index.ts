export interface AttachedFile {
  id: string;
  url: string;
  filename: string;
  size?: number;
  mimetype?: string;
}

export interface RichContentBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'file';
  content: string;
  metadata?: {
    alt?: string;
    caption?: string;
    [key: string]: any;
  };
}

