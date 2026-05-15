'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUploadDragDrop } from '@/components/file-upload-drag-drop';
import { useSubmissionStatusLabel } from '@/lib/i18n/hooks';
import toast from 'react-hot-toast';
import { useTranslations } from '@/contexts/locale-context';
import {
  ArrowLeft,
  ClipboardList,
  Download,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';

interface UploadedFile {
  file_url: string;
  file_name: string;
  file_size?: number;
  mime_type?: string;
}

interface AssignmentRow {
  id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  max_score: number;
  is_published: boolean;
  session_log?: { session_number: number } | null;
  attachments: UploadedFile[];
  _count?: { submissions: number };
  submitted_count?: number;
}

interface SubmissionRow {
  id: string;
  status: string;
  note: string | null;
  submitted_at: string | null;
  score: number | null;
  feedback: string | null;
  registration: { student_name: string; phone: string };
  files: UploadedFile[];
}

interface AssignmentsManagerProps {
  groupId: string;
  groupName?: string;
  courseTitle?: string;
}

export function AssignmentsManager({ groupId, groupName, courseTitle }: AssignmentsManagerProps) {
  const t = useTranslations();
  const submissionStatusLabel = useSubmissionStatusLabel();
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [gradeForm, setGradeForm] = useState<Record<string, { score: string; feedback: string }>>({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    due_at: '',
    max_score: '10',
    session_number: '',
    attachments: [] as UploadedFile[],
  });
  const [pendingAttach, setPendingAttach] = useState<UploadedFile | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/dashboard/study-groups/${groupId}/assignments`);
      if (res.ok) setAssignments(await res.json());
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  const loadSubmissions = async (assignmentId: string) => {
    const res = await fetch(
      `/api/dashboard/study-groups/${groupId}/assignments/${assignmentId}`
    );
    if (!res.ok) return;
    const data = await res.json();
    setSubmissions(data.submissions);
    const initial: Record<string, { score: string; feedback: string }> = {};
    data.submissions.forEach((s: SubmissionRow) => {
      initial[s.id] = {
        score: s.score != null ? String(s.score) : '',
        feedback: s.feedback || '',
      };
    });
    setGradeForm(initial);
    setGradingId(assignmentId);
  };

  const createAssignment = async () => {
    if (!form.title.trim()) {
      toast.error(t('assignments.teacher.errTitle'));
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/dashboard/study-groups/${groupId}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          due_at: form.due_at || null,
          max_score: Number(form.max_score) || 10,
          session_number: form.session_number ? Number(form.session_number) : null,
          attachments: form.attachments,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      toast.success(t('assignments.teacher.createSuccess'));
      setShowCreate(false);
      setForm({
        title: '',
        description: '',
        due_at: '',
        max_score: '10',
        session_number: '',
        attachments: [],
      });
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('assignments.teacher.createFailed'));
    } finally {
      setSaving(false);
    }
  };

  const deleteAssignment = async (id: string) => {
    if (!confirm(t('assignments.teacher.deleteConfirm'))) return;
    try {
      const res = await fetch(`/api/dashboard/study-groups/${groupId}/assignments/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(t('assignments.teacher.deleteSuccess'));
      if (gradingId === id) setGradingId(null);
      load();
    } catch {
      toast.error(t('assignments.teacher.deleteFailed'));
    }
  };

  const saveGrade = async (submissionId: string, assignmentId: string, maxScore: number) => {
    const g = gradeForm[submissionId];
    const score = g?.score === '' ? null : Number(g?.score);
    if (score != null && (Number.isNaN(score) || score < 0 || score > maxScore)) {
      toast.error(t('assignments.teacher.scoreRange', { max: maxScore }));
      return;
    }
    try {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/assignments/${assignmentId}/submissions/${submissionId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            score,
            feedback: g?.feedback,
            status: score != null ? 'graded' : 'submitted',
          }),
        }
      );
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      toast.success(t('assignments.teacher.saveScoreSuccess'));
      loadSubmissions(assignmentId);
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.sessions.saveFailed'));
    }
  };

  const returnSubmission = async (submissionId: string, assignmentId: string) => {
    try {
      await fetch(
        `/api/dashboard/study-groups/${groupId}/assignments/${assignmentId}/submissions/${submissionId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'returned', score: null }),
        }
      );
      toast.success(t('assignments.teacher.resubmitSuccess'));
      loadSubmissions(assignmentId);
    } catch {
      toast.error(t('assignments.teacher.failed'));
    }
  };

  const currentAssignment = assignments.find((a) => a.id === gradingId);

  if (loading) {
    return <p className="text-gray-500">{t('common.loading')}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Link href={`/dashboard/classes/${groupId}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('lms.sessions.back')}
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-blue-900">{t('assignments.teacher.title')}</h1>
          {(groupName || courseTitle) && (
            <p className="text-gray-600 text-sm">
              {groupName}
              {courseTitle ? ` · ${courseTitle}` : ''}
            </p>
          )}
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          <Plus className="w-4 h-4 mr-2" />
          {showCreate ? t('assignments.teacher.close') : t('assignments.teacher.assign')}
        </Button>
      </div>

      {showCreate && (
        <Card>
          <CardHeader>
            <CardTitle>{t('assignments.teacher.createTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder={t('assignments.teacher.titlePlaceholder')}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Input
                type="number"
                min={1}
                placeholder={t('assignments.teacher.sessionPlaceholder')}
                value={form.session_number}
                onChange={(e) => setForm({ ...form, session_number: e.target.value })}
              />
              <Input
                type="datetime-local"
                value={form.due_at}
                onChange={(e) => setForm({ ...form, due_at: e.target.value })}
              />
              <Input
                type="number"
                min={0}
                step={0.5}
                placeholder={t('assignments.teacher.maxScorePlaceholder')}
                value={form.max_score}
                onChange={(e) => setForm({ ...form, max_score: e.target.value })}
              />
              <Input
                className="sm:col-span-2"
                placeholder={t('assignments.teacher.descriptionPlaceholder')}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <FileUploadDragDrop
              uploadType="file"
              maxSizeMB={25}
              onUploadSuccess={(url, filename, size, mimetype) => {
                setPendingAttach({
                  file_url: url,
                  file_name: filename,
                  file_size: size,
                  mime_type: mimetype,
                });
              }}
            >
              <p className="text-sm text-center py-3 text-gray-600">{t('assignments.teacher.attachPrompt')}</p>
            </FileUploadDragDrop>
            {pendingAttach && (
              <div className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                <span>{pendingAttach.file_name}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setForm({ ...form, attachments: [...form.attachments, pendingAttach] });
                    setPendingAttach(null);
                  }}
                >
                  {t('assignments.teacher.addFile')}
                </Button>
              </div>
            )}
            {form.attachments.length > 0 && (
              <ul className="text-sm space-y-1">
                {form.attachments.map((f, i) => (
                  <li key={i} className="flex justify-between">
                    {f.file_name}
                    <button
                      type="button"
                      className="text-red-600 text-xs"
                      onClick={() =>
                        setForm({
                          ...form,
                          attachments: form.attachments.filter((_, j) => j !== i),
                        })
                      }
                    >
                      {t('common.delete')}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Button onClick={createAssignment} disabled={saving}>
              {t('assignments.teacher.create')}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5" />
              {t('assignments.teacher.listTitle', { count: assignments.length })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {assignments.length === 0 ? (
              <p className="text-sm text-gray-500">{t('assignments.teacher.empty')}</p>
            ) : (
              assignments.map((a) => (
                <div
                  key={a.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    gradingId === a.id ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                  onClick={() => loadSubmissions(a.id)}
                >
                  <p className="font-medium text-gray-900">{a.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {a.session_log
                      ? t('assignments.teacher.sessionPrefix', {
                          number: a.session_log.session_number,
                        })
                      : ''}
                    {t('assignments.teacher.maxScore', { score: a.max_score })}
                    {a.due_at &&
                      ` · ${t('assignments.teacher.due', {
                        date: new Date(a.due_at).toLocaleString(),
                      })}`}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    {t('assignments.teacher.submittedCount', {
                      count: a.submitted_count ?? 0,
                    })}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-1 text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteAssignment(a.id);
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('assignments.teacher.grading')}</CardTitle>
            <CardDescription>
              {currentAssignment
                ? currentAssignment.title
                : t('assignments.teacher.selectToGrade')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!gradingId ? (
              <p className="text-sm text-gray-500">{t('assignments.teacher.selectHint')}</p>
            ) : submissions.length === 0 ? (
              <p className="text-sm text-gray-500">{t('assignments.teacher.noStudents')}</p>
            ) : (
              <ul className="space-y-4 max-h-[600px] overflow-y-auto">
                {submissions.map((s) => (
                  <li key={s.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-medium">{s.registration.student_name}</p>
                        <p className="text-xs text-gray-500">{s.registration.phone}</p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                        {submissionStatusLabel(s.status)}
                      </span>
                    </div>
                    {s.files.length > 0 && (
                      <ul className="text-sm space-y-1">
                        {s.files.map((f) => (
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
                    {s.note && (
                      <p className="text-sm text-gray-600">
                        {t('assignments.teacher.notePrefix')} {s.note}
                      </p>
                    )}
                    {s.submitted_at && (
                      <p className="text-xs text-gray-400">
                        {t('assignments.teacher.submittedAt', {
                          date: new Date(s.submitted_at).toLocaleString(),
                        })}
                      </p>
                    )}
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Input
                        type="number"
                        min={0}
                        max={currentAssignment?.max_score}
                        step={0.5}
                        placeholder={t('assignments.teacher.scorePlaceholder', {
                          max: currentAssignment?.max_score ?? 10,
                        })}
                        value={gradeForm[s.id]?.score ?? ''}
                        onChange={(e) =>
                          setGradeForm({
                            ...gradeForm,
                            [s.id]: { ...gradeForm[s.id], score: e.target.value },
                          })
                        }
                      />
                      <Input
                        placeholder={t('assignments.teacher.feedbackPlaceholder')}
                        value={gradeForm[s.id]?.feedback ?? ''}
                        onChange={(e) =>
                          setGradeForm({
                            ...gradeForm,
                            [s.id]: { ...gradeForm[s.id], feedback: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          saveGrade(s.id, gradingId, currentAssignment?.max_score ?? 10)
                        }
                      >
                        <Save className="w-3 h-3 mr-1" />
                        {t('assignments.teacher.saveScore')}
                      </Button>
                      {s.status === 'submitted' || s.status === 'graded' ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => returnSubmission(s.id, gradingId)}
                        >
                          {t('assignments.teacher.requestResubmit')}
                        </Button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
