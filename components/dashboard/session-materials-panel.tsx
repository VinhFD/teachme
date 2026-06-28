'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUploadDragDrop } from '@/components/file-upload-drag-drop';
import { Download, FileText, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslations } from '@/contexts/locale-context';

interface Material {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_name: string;
}

interface SessionMaterialsPanelProps {
  groupId: string;
  sessionNumber: number;
  readOnly?: boolean;
}

export function SessionMaterialsPanel({
  groupId,
  sessionNumber,
  readOnly = false,
}: SessionMaterialsPanelProps) {
  const t = useTranslations();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [pendingFile, setPendingFile] = useState<{
    url: string;
    name: string;
    size?: number;
    mime?: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${sessionNumber}/materials`
      );
      if (res.ok) setMaterials(await res.json());
    } finally {
      setLoading(false);
    }
  }, [groupId, sessionNumber]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const addMaterial = async () => {
    if (!pendingFile) {
      toast.error(t('materials.teacher.uploadFirst'));
      return;
    }
    if (!title.trim()) {
      toast.error(t('materials.teacher.errTitle'));
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${sessionNumber}/materials`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            file_url: pendingFile.url,
            file_name: pendingFile.name,
            file_size: pendingFile.size,
            mime_type: pendingFile.mime,
          }),
        }
      );
      if (!res.ok) throw new Error('Failed');
      toast.success(t('materials.teacher.addSuccess'));
      setTitle('');
      setPendingFile(null);
      load();
    } catch {
      toast.error(t('materials.teacher.addFailed'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm(t('materials.teacher.deleteConfirm'))) return;
    try {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${sessionNumber}/materials/${id}`,
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('Failed');
      toast.success(t('assignments.teacher.deleteSuccess'));
      load();
    } catch {
      toast.error(t('assignments.teacher.deleteFailed'));
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">{t('materials.teacher.loading')}</p>;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
        <FileText className="w-4 h-4" />
        {t('materials.teacher.title', { session: sessionNumber })}
      </h3>

      {!readOnly && (
        <div className="border border-dashed border-gray-300 rounded-lg p-4 space-y-3 bg-gray-50">
          <Input
            placeholder={t('materials.teacher.titlePlaceholder')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <FileUploadDragDrop
            uploadType="file"
            maxSizeMB={25}
            onUploadSuccess={(url, filename, size, mimetype) => {
              setPendingFile({ url, name: filename, size, mime: mimetype });
              if (!title) setTitle(filename.replace(/\.[^.]+$/, ''));
            }}
          >
            <div className="text-center py-4">
              <Upload className="w-8 h-8 text-content-subtle mx-auto mb-2" />
              <p className="text-sm text-gray-600">{t('materials.teacher.dropHint')}</p>
              {pendingFile && (
                <p className="text-xs text-green-700 mt-2">✓ {pendingFile.name}</p>
              )}
            </div>
          </FileUploadDragDrop>
          <Button type="button" size="sm" onClick={addMaterial} disabled={saving || !pendingFile}>
            {t('materials.teacher.add')}
          </Button>
        </div>
      )}

      {materials.length === 0 ? (
        <p className="text-sm text-gray-500">{t('materials.teacher.empty')}</p>
      ) : (
        <ul className="space-y-2">
          {materials.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between gap-2 p-3 border border-gray-200 rounded-lg bg-white"
            >
              <div className="min-w-0">
                <p className="font-medium text-sm text-gray-900 truncate">{m.title}</p>
                <p className="text-xs text-gray-500 truncate">{m.file_name}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a href={m.file_url} target="_blank" rel="noopener noreferrer">
                  <Button type="button" variant="ghost" size="sm" title={t('common.downloadTitle')}>
                    <Download className="w-4 h-4" />
                  </Button>
                </a>
                {!readOnly && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => remove(m.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
