'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUploadDragDrop } from '@/components/file-upload-drag-drop';
import { isSubmissionLate } from '@/shared/assignments';
import { useSubmissionStatusLabel } from '@/lib/i18n/hooks';
import toast from 'react-hot-toast';
import { Download, FileText, Upload } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

interface Material {
  id: string;
  title: string;
  file_url: string;
  file_name: string;
}

interface AssignmentItem {
  id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  max_score: number;
  session_number: number | null;
  attachments: { file_url: string; file_name: string }[];
  submission: {
    id: string;
    status: string;
    note: string | null;
    submitted_at: string | null;
    score: number | null;
    feedback: string | null;
    files: { file_url: string; file_name: string }[];
  } | null;
}

interface StudentClassroomPanelProps {
  token: string;
  activeSession?: number;
}

export function StudentClassroomPanel({ token, activeSession = 1 }: StudentClassroomPanelProps) {
  const t = useTranslations();
  const submissionStatusLabel = useSubmissionStatusLabel();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [submitNotes, setSubmitNotes] = useState<Record<string, string>>({});
  const [pendingFiles, setPendingFiles] = useState<
    Record<string, { file_url: string; file_name: string; file_size?: number; mime_type?: string }[]>
  >({});

  const load = useCallback(async () => {
    try {
      const [matRes, asgRes] = await Promise.all([
        fetch(`/api/learn/${token}/sessions/${activeSession}/materials`),
        fetch(`/api/learn/${token}/assignments`),
      ]);
      if (matRes.ok) setMaterials(await matRes.json());
      if (asgRes.ok) setAssignments(await asgRes.json());
    } finally {
      setLoading(false);
    }
  }, [token, activeSession]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const addPendingFile = (
    assignmentId: string,
    url: string,
    name: string,
    size?: number,
    mime?: string
  ) => {
    setPendingFiles((prev) => ({
      ...prev,
      [assignmentId]: [
        ...(prev[assignmentId] || []),
        { file_url: url, file_name: name, file_size: size, mime_type: mime },
      ],
    }));
  };

  const submitAssignment = async (assignmentId: string) => {
    const files = pendingFiles[assignmentId];
    if (!files?.length) {
      toast.error(t('assignments.student.errUpload'));
      return;
    }
    setSubmittingId(assignmentId);
    try {
      const res = await fetch(`/api/learn/${token}/assignments/${assignmentId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          note: submitNotes[assignmentId] || '',
          files,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      toast.success(t('assignments.student.submitSuccess'));
      setPendingFiles((prev) => ({ ...prev, [assignmentId]: [] }));
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('assignments.student.submitFailed'));
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">{t('assignments.student.loading')}</p>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5" />
            {t('assignments.student.materialsTitle', { session: activeSession })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {materials.length === 0 ? (
            <p className="text-sm text-gray-500">{t('assignments.student.noMaterials')}</p>
          ) : (
            <ul className="space-y-2">
              {materials.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between p-3 border rounded-lg bg-white"
                >
                  <span className="font-medium text-sm">{m.title}</span>
                  <a href={m.file_url} target="_blank" rel="noopener noreferrer">
                    <Button type="button" variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-1" />
                      {t('common.download')}
                    </Button>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('assignments.student.assignmentsTitle')}</CardTitle>
          <CardDescription>{t('assignments.student.assignmentsDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {assignments.length === 0 ? (
            <p className="text-sm text-gray-500">{t('assignments.student.empty')}</p>
          ) : (
            assignments.map((a) => {
              const sub = a.submission;
              const canSubmit =
                !sub || sub.status === 'not_submitted' || sub.status === 'returned';
              const late =
                sub?.submitted_at && isSubmissionLate(a.due_at, sub.submitted_at);

              return (
                <div key={a.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div>
                    <p className="font-semibold text-gray-900">{a.title}</p>
                    {a.session_number && (
                      <p className="text-xs text-gray-500">
                        {t('assignments.student.sessionPrefix', { number: a.session_number })}
                      </p>
                    )}
                    {a.description && (
                      <p className="text-sm text-gray-600 mt-1">{a.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {t('assignments.student.maxScore', { score: a.max_score })}
                      {a.due_at &&
                        ` · ${t('assignments.student.due', { date: new Date(a.due_at).toLocaleString() })}`}
                    </p>
                  </div>

                  {a.attachments.length > 0 && (
                    <ul className="text-sm space-y-1">
                      <p className="text-xs font-medium text-gray-600">{t('assignments.student.promptFiles')}</p>
                      {a.attachments.map((f) => (
                        <li key={f.file_url}>
                          <a
                            href={f.file_url}
                            className="text-blue-600 hover:underline flex items-center gap-1"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Download className="w-3 h-3" />
                            {f.file_name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sub && (
                    <div className="bg-gray-50 rounded p-3 text-sm space-y-1">
                      <p>
                        <span className="font-medium">{t('assignments.student.status')}</span>{' '}
                        {submissionStatusLabel(sub.status)}
                        {late && (
                          <span className="text-amber-600 ml-1">{t('assignments.student.late')}</span>
                        )}
                      </p>
                      {sub.score != null && (
                        <p>
                          <span className="font-medium">{t('assignments.student.score')}</span>{' '}
                          {sub.score}/{a.max_score}
                        </p>
                      )}
                      {sub.feedback && (
                        <p>
                          <span className="font-medium">{t('assignments.student.feedback')}</span>{' '}
                          {sub.feedback}
                        </p>
                      )}
                      {sub.files.length > 0 && (
                        <ul>
                          <p className="font-medium text-xs">{t('assignments.student.submittedFiles')}</p>
                          {sub.files.map((f) => (
                            <li key={f.file_url}>
                              <a href={f.file_url} className="text-blue-600 text-xs">
                                {f.file_name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {canSubmit && (
                    <div className="border-t pt-3 space-y-2">
                      <Input
                        placeholder={t('assignments.student.notePlaceholder')}
                        value={submitNotes[a.id] || ''}
                        onChange={(e) =>
                          setSubmitNotes({ ...submitNotes, [a.id]: e.target.value })
                        }
                      />
                      <FileUploadDragDrop
                        uploadType="file"
                        maxSizeMB={25}
                        onUploadSuccess={(url, name, size, mime) =>
                          addPendingFile(a.id, url, name, size, mime)
                        }
                      >
                        <p className="text-center py-3 text-sm text-gray-600 flex items-center justify-center gap-2">
                          <Upload className="w-4 h-4" />
                          {t('assignments.student.uploadWork')}
                        </p>
                      </FileUploadDragDrop>
                      {(pendingFiles[a.id]?.length ?? 0) > 0 && (
                        <ul className="text-xs text-green-700">
                          {pendingFiles[a.id]!.map((f, i) => (
                            <li key={i}>✓ {f.file_name}</li>
                          ))}
                        </ul>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        disabled={submittingId === a.id}
                        onClick={() => submitAssignment(a.id)}
                      >
                        {submittingId === a.id
                          ? t('assignments.student.submitting')
                          : t('assignments.student.submit')}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
