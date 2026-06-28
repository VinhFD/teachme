'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ATTENDANCE_STATUS_VALUES, calcProgress, type AttendanceStatus } from '@/shared/lms';
import { normalizeSessionCount, parseSyllabus } from '@/shared/syllabus';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Save,
  Users,
  XCircle,
} from 'lucide-react';
import { SessionMaterialsPanel } from '@/components/dashboard/session-materials-panel';
import { SessionMeetingPanel } from '@/components/dashboard/session-meeting-panel';
import { useLocale, useTranslations } from '@/contexts/locale-context';

interface Registration {
  id: string;
  student_name: string;
  phone: string;
}

interface SessionRow {
  id: string;
  session_number: number;
  session_date: string | null;
  summary: string | null;
  completed: boolean;
  present_count: number;
}

type SessionFilter = 'all' | 'completed' | 'pending';

interface GroupLmsManagerProps {
  groupId: string;
}

function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatSessionDate(iso: string | null | undefined, noDateLabel: string): string {
  if (!iso) return noDateLabel;
  return new Date(iso).toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function GroupLmsManager({ groupId }: GroupLmsManagerProps) {
  const t = useTranslations();
  const { messages } = useLocale();
  const [loading, setLoading] = useState(true);
  const [groupName, setGroupName] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [sessionCount, setSessionCount] = useState(24);
  const [syllabus, setSyllabus] = useState<ReturnType<typeof parseSyllabus>>([]);
  const [activeSession, setActiveSession] = useState<number>(1);
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('all');
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [joinMeta, setJoinMeta] = useState<
    Record<string, { joined_at: string | null; duration_seconds: number | null }>
  >({});
  const [sessionSummary, setSessionSummary] = useState('');
  const [sessionDate, setSessionDate] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/dashboard/study-groups/${groupId}/sessions`);
      if (!res.ok) throw new Error('Failed to load');
      const data = await res.json();
      setGroupName(data.group.name);
      setCourseTitle(data.group.course.title);
      setRegistrations(data.registrations);
      setSessions(data.sessions);
      const count = normalizeSessionCount(data.group.course.session_count);
      setSessionCount(count);
      setSyllabus(parseSyllabus(data.group.course.syllabus, count) || []);

      const firstPending = (data.sessions as SessionRow[]).find((s) => !s.completed);
      if (firstPending) {
        setActiveSession(firstPending.session_number);
      }
    } catch {
      toast.error(t('lms.sessions.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  const loadAttendance = useCallback(
    async (sessionNumber: number) => {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${sessionNumber}/attendance`
      );
      if (!res.ok) return;
      const data = await res.json();
      const map: Record<string, AttendanceStatus> = {};
      const meta: Record<string, { joined_at: string | null; duration_seconds: number | null }> =
        {};
      data.registrations.forEach((r: Registration) => {
        const found = data.session?.attendances?.find(
          (a: {
            registration_id: string;
            status: string;
            joined_at?: string | null;
            duration_seconds?: number | null;
          }) => a.registration_id === r.id
        );
        map[r.id] = (found?.status as AttendanceStatus) || 'absent';
        meta[r.id] = {
          joined_at: found?.joined_at ?? null,
          duration_seconds: found?.duration_seconds ?? null,
        };
      });
      setAttendance(map);
      setJoinMeta(meta);
      setSessionSummary(data.session?.summary || '');
      setSessionDate(toDateInputValue(data.session?.session_date));
    },
    [groupId]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!loading) loadAttendance(activeSession);
  }, [activeSession, loading, loadAttendance]);

  const completedCount = sessions.filter((s) => s.completed).length;
  const progress = calcProgress(completedCount, sessionCount);
  const activeRow = sessions.find((s) => s.session_number === activeSession);
  const syllabusRow = syllabus?.find((r) => r.buoi === activeSession);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (sessionFilter === 'completed') return s.completed;
      if (sessionFilter === 'pending') return !s.completed;
      return true;
    });
  }, [sessions, sessionFilter]);

  const patchSession = async (payload: {
    session_number: number;
    session_date?: string | null;
    summary?: string;
    completed?: boolean;
  }) => {
    const res = await fetch(`/api/dashboard/study-groups/${groupId}/sessions`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Update failed');
    }
    return res.json();
  };

  const saveSessionInfo = async () => {
    setSaving(true);
    try {
      await patchSession({
        session_number: activeSession,
        session_date: sessionDate || null,
        summary: sessionSummary,
      });
      toast.success(t('lms.sessions.saveSessionSuccess'));
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.sessions.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const saveAttendance = async (markCompleted: boolean) => {
    setSaving(true);
    try {
      const records = registrations.map((r) => ({
        registration_id: r.id,
        status: attendance[r.id] || 'absent',
      }));
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${activeSession}/attendance`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ records, mark_completed: markCompleted }),
        }
      );
      if (!res.ok) throw new Error('Save failed');

      await patchSession({
        session_number: activeSession,
        session_date: sessionDate || null,
        summary: sessionSummary,
        completed: markCompleted,
      });

      toast.success(markCompleted ? t('lms.sessions.completeSuccess') : t('lms.sessions.saveAttendanceSuccess'));
      load();
      loadAttendance(activeSession);
    } catch {
      toast.error(t('lms.sessions.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const toggleCompleted = async (sessionNumber: number, completed: boolean) => {
    try {
      await patchSession({ session_number: sessionNumber, completed });
      toast.success(completed ? t('lms.sessions.markCompleteSuccess') : t('lms.sessions.reopenSuccess'));
      load();
    } catch {
      toast.error(t('lms.sessions.updateFailed'));
    }
  };

  if (loading) {
    return <p className="text-gray-500">{t('lms.sessions.loading')}</p>;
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
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-blue-900">{t('lms.sessions.title')}</h1>
          <p className="text-gray-600 text-sm">
            {groupName} · {courseTitle}
          </p>
        </div>
        <Link href={`/dashboard/classes/${groupId}/assignments`}>
          <Button variant="outline" size="sm">
            {t('lms.sessions.assignments')}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600">{t('lms.sessions.progress')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-700">{progress.percent}%</p>
            <p className="text-sm text-gray-500">
              {t('lms.sessions.completedSessions', {
                completed: progress.completed,
                total: progress.total,
              })}
            </p>
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
              <Users className="w-4 h-4" /> {t('lms.sessions.students')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{registrations.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> {t('lms.sessions.activeSession')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{t('lms.sessions.sessionNumber', { number: activeSession })}</p>
            <p className="text-sm text-gray-500 mt-1">
              {activeRow?.completed ? t('lms.sessions.completed') : t('lms.sessions.notCompleted')}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              {t('lms.sessions.sessionList', { count: sessions.length })}
            </CardTitle>
            <div className="flex flex-wrap gap-1 mt-2">
              {(
                [
                  { value: 'all', label: t('common.all') },
                  { value: 'pending', label: t('lms.sessions.filterPending') },
                  { value: 'completed', label: t('lms.sessions.filterCompleted') },
                ] as const
              ).map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setSessionFilter(f.value)}
                  className={`px-2 py-1 text-xs rounded-md ${
                    sessionFilter === f.value
                      ? 'bg-blue-100 text-blue-800 font-medium'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="max-h-[520px] overflow-y-auto space-y-1 p-0 pt-0 px-6 pb-6">
            {filteredSessions.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">{t('lms.sessions.noMatching')}</p>
            ) : (
              filteredSessions.map((s) => {
                const row = syllabus?.find((r) => r.buoi === s.session_number);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSession(s.session_number)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm border transition-colors ${
                      activeSession === s.session_number
                        ? 'bg-blue-50 border-blue-200 text-blue-900'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">
                        {t('lms.sessions.sessionNumber', { number: s.session_number })}
                      </span>
                      {s.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {row?.noiDung || '—'}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatSessionDate(s.session_date, t('lms.sessions.noDate'))}
                    </p>
                    {registrations.length > 0 && (
                      <p className="text-xs text-content mt-0.5">
                        {t('lms.sessions.presentCount', {
                          present: s.present_count,
                          total: registrations.length,
                        })}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <CardTitle>{t('lms.sessions.sessionNumber', { number: activeSession })}</CardTitle>
                <CardDescription className="mt-1">
                  {syllabusRow?.noiDung || t('lms.sessions.syllabusFallback')}
                </CardDescription>
              </div>
              {activeRow?.completed ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => toggleCompleted(activeSession, false)}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  {t('lms.sessions.reopenSession')}
                </Button>
              ) : (
                <span className="text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-800">
                  {t('lms.sessions.notCompleted')}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {t('lms.sessions.sessionDate')}
                </label>
                <Input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={saveSessionInfo}
                  disabled={saving}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {t('lms.sessions.saveDateNote')}
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                {t('lms.sessions.sessionNote')}
              </label>
              <Input
                placeholder={t('lms.sessions.sessionNotePlaceholder')}
                value={sessionSummary}
                onChange={(e) => setSessionSummary(e.target.value)}
              />
            </div>

            <SessionMeetingPanel
              groupId={groupId}
              sessionNumber={activeSession}
              onUpdated={() => loadAttendance(activeSession)}
            />

            <SessionMaterialsPanel groupId={groupId} sessionNumber={activeSession} />

            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">{t('lms.sessions.attendance')}</h3>
              {registrations.length === 0 ? (
                <p className="text-sm text-gray-500 py-4 bg-gray-50 rounded-lg text-center">
                  {t('lms.sessions.noStudentsAttendance')}
                </p>
              ) : (
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-2 px-3">{t('lms.sessions.tableStudent')}</th>
                        <th className="text-left py-2 px-3">{t('lms.sessions.tablePhone')}</th>
                        <th className="text-left py-2 px-3">{t('lms.meeting.joinedAt')}</th>
                        <th className="text-left py-2 px-3">{t('lms.sessions.tableStatus')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.map((r) => (
                        <tr key={r.id} className="border-t border-gray-100">
                          <td className="py-2 px-3 font-medium">{r.student_name}</td>
                          <td className="py-2 px-3 text-gray-600">{r.phone}</td>
                          <td className="py-2 px-3 text-gray-600 text-xs">
                            {joinMeta[r.id]?.joined_at
                              ? new Date(joinMeta[r.id].joined_at!).toLocaleString('vi-VN')
                              : '—'}
                          </td>
                          <td className="py-2 px-3">
                            <select
                              className="border border-gray-300 rounded px-2 py-1 w-full max-w-[140px]"
                              value={attendance[r.id] || 'absent'}
                              onChange={(e) =>
                                setAttendance({
                                  ...attendance,
                                  [r.id]: e.target.value as AttendanceStatus,
                                })
                              }
                            >
                              {ATTENDANCE_STATUS_VALUES.map((value) => (
                                <option key={value} value={value}>
                                  {messages.lms.attendance[value]}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => saveAttendance(false)}
                disabled={saving || registrations.length === 0}
              >
                {t('lms.sessions.saveAttendance')}
              </Button>
              <Button
                type="button"
                onClick={() => saveAttendance(true)}
                disabled={saving || registrations.length === 0}
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {t('lms.sessions.completeSession', { number: activeSession })}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
