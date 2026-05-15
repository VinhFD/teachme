'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TimeSlotPicker } from '@/components/shared/time-slot-picker';
import { parseScheduleSlots } from '@/shared/study-group';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Save,
  UserPlus,
  UserMinus,
  Users,
} from 'lucide-react';
import { calcProgress } from '@/shared/lms';
import { useTranslations } from '@/contexts/locale-context';

interface RegistrationRow {
  id: string;
  student_name: string;
  phone: string;
  student_location: string;
  created_at: string;
}

interface SessionPreview {
  id: string;
  session_number: number;
  session_date: string | null;
  summary: string | null;
  completed: boolean;
}

interface ClassDetailManagerProps {
  groupId: string;
}

export function ClassDetailManager({ groupId }: ClassDetailManagerProps) {
  const t = useTranslations();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [courseId, setCourseId] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [sessionCount, setSessionCount] = useState(24);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [available, setAvailable] = useState<RegistrationRow[]>([]);
  const [selectedAdd, setSelectedAdd] = useState('');
  const [sessions, setSessions] = useState<SessionPreview[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    location: '',
    schedule_slots: [] as string[],
    max_students: '',
    is_open: true,
  });

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/dashboard/study-groups/${groupId}`);
      if (!res.ok) throw new Error('Failed to load');
      const data = await res.json();
      const g = data.group;
      setCourseId(g.course.id);
      setCourseTitle(g.course.title);
      setSessionCount(g.course.session_count ?? 24);
      setCompletedSessions(g.completed_sessions ?? 0);
      setRegistrations(data.registrations);
      setAvailable(data.available_registrations);
      setForm({
        name: g.name,
        description: g.description || '',
        location: g.location,
        schedule_slots: g.schedule_slots_parsed || parseScheduleSlots(g.schedule_slots),
        max_students: g.max_students != null ? String(g.max_students) : '',
        is_open: g.is_open,
      });
      const sessionsRes = await fetch(`/api/dashboard/study-groups/${groupId}/sessions`);
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        setSessions(sessionsData.sessions ?? []);
      }
    } catch {
      toast.error(t('lms.classDetail.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [groupId, t]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    if (!form.name.trim() || !form.location.trim()) {
      toast.error(t('lms.classes.errNameLocation'));
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/dashboard/courses/${courseId}/study-groups/${groupId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          location: form.location,
          schedule_slots: form.schedule_slots,
          max_students: form.max_students ? Number(form.max_students) : null,
          is_open: form.is_open,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Update failed');
      }
      toast.success(t('lms.classDetail.saveSuccess'));
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.classDetail.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const assignRegistration = async (registrationId: string, studyGroupId: string | null) => {
    try {
      const res = await fetch(`/api/dashboard/registrations/${registrationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ study_group_id: studyGroupId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      toast.success(
        studyGroupId ? t('lms.classDetail.addSuccess') : t('lms.classDetail.removeSuccess')
      );
      setSelectedAdd('');
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.classDetail.updateFailed'));
    }
  };

  if (loading) {
    return <p className="text-gray-500">{t('common.loading')}</p>;
  }

  const enrolled = registrations.length;
  const max = form.max_students ? Number(form.max_students) : null;
  const isFull = max != null && enrolled >= max;
  const progressPercent = calcProgress(completedSessions, sessionCount).percent;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/dashboard/classes">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('lms.classDetail.back')}
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-blue-900 truncate">{form.name}</h1>
          <p className="text-gray-600">{courseTitle}</p>
        </div>
        <Link href={`/dashboard/classes/${groupId}/sessions`}>
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            {t('lms.classDetail.sessions')}
          </Button>
        </Link>
        <Link href={`/dashboard/classes/${groupId}/assignments`}>
          <Button>{t('lms.classDetail.assignments')}</Button>
        </Link>
      </div>

      <Card className="border-blue-100 bg-blue-50/30">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              {t('lms.classDetail.sessionsCard')}
            </CardTitle>
            <CardDescription>
              {t('lms.classDetail.sessionsProgress', {
                completed: completedSessions,
                total: sessionCount,
                percent: progressPercent,
              })}
            </CardDescription>
          </div>
          <Link href={`/dashboard/classes/${groupId}/sessions`}>
            <Button size="sm">{t('lms.classDetail.viewAllSessions')}</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-sm text-gray-500">{t('lms.classDetail.noSessions')}</p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto">
              {sessions.slice(0, 8).map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-blue-100 last:border-0"
                >
                  <Link
                    href={`/dashboard/classes/${groupId}/sessions`}
                    className="font-medium text-blue-900 hover:underline"
                  >
                    {t('lms.classDetail.sessionNumber', { number: s.session_number })}
                    {s.summary && (
                      <span className="font-normal text-gray-500 ml-2 truncate max-w-[200px] inline-block align-bottom">
                        — {s.summary}
                      </span>
                    )}
                  </Link>
                  <span className="flex items-center gap-2 shrink-0 text-gray-500">
                    {s.session_date
                      ? new Date(s.session_date).toLocaleDateString('vi-VN')
                      : t('lms.classDetail.noDate')}
                    {s.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {sessions.length > 8 && (
            <p className="text-xs text-gray-500 mt-2">
              {t('lms.classDetail.moreSessions', { count: sessions.length - 8 })}{' '}
              <Link href={`/dashboard/classes/${groupId}/sessions`} className="text-blue-600 hover:underline">
                {t('lms.classDetail.viewFull')}
              </Link>
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">{t('lms.classDetail.students')}</p>
            <p className="text-2xl font-bold text-blue-900">
              {enrolled}
              {max != null ? ` / ${max}` : ''}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">{t('lms.classDetail.sessionProgress')}</p>
            <p className="text-2xl font-bold text-blue-900">
              {completedSessions} / {sessionCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">{t('lms.classDetail.newRegistration')}</p>
            <p className="text-2xl font-bold text-blue-900">
              {form.is_open ? t('common.open') : t('common.closedRegistration')}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('lms.classDetail.settingsTitle')}</CardTitle>
          <CardDescription>{t('lms.classDetail.settingsDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder={t('lms.classDetail.namePlaceholder')}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              placeholder={t('lms.classDetail.locationPlaceholder')}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              className="sm:col-span-2"
              placeholder={t('lms.classDetail.descriptionPlaceholder')}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Input
              type="number"
              min={1}
              placeholder={t('lms.classDetail.maxStudents')}
              value={form.max_students}
              onChange={(e) => setForm({ ...form, max_students: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.is_open}
                onChange={(e) => setForm({ ...form, is_open: e.target.checked })}
                className="rounded border-gray-300"
              />
              {t('lms.classDetail.allowRegistration')}
            </label>
            <div className="sm:col-span-2">
              <TimeSlotPicker
                value={form.schedule_slots}
                onChange={(slots) => setForm({ ...form, schedule_slots: slots })}
                label={t('lms.classDetail.schedule')}
              />
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? t('lms.classDetail.saving') : t('lms.classDetail.saveChanges')}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            {t('lms.classDetail.rosterTitle', { count: enrolled })}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {available.length > 0 && (
            <div className="flex flex-wrap items-end gap-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {t('lms.classDetail.addUnassigned')}
                </label>
                <select
                  value={selectedAdd}
                  onChange={(e) => setSelectedAdd(e.target.value)}
                  disabled={isFull}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">{t('lms.classDetail.selectStudent')}</option>
                  {available.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.student_name} · {r.phone}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                disabled={!selectedAdd || isFull}
                onClick={() => assignRegistration(selectedAdd, groupId)}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                {t('lms.classDetail.addToClass')}
              </Button>
              {isFull && (
                <p className="text-xs text-amber-700 w-full">{t('lms.classDetail.classFull')}</p>
              )}
            </div>
          )}

          {registrations.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">
              {t('lms.classDetail.emptyRosterLong')}
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {registrations.map((r) => (
                <li key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-gray-900">{r.student_name}</p>
                    <p className="text-sm text-gray-600">
                      {r.phone} · {r.student_location}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => assignRegistration(r.id, null)}
                  >
                    <UserMinus className="w-4 h-4 mr-1" />
                    {t('lms.classDetail.remove')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-sm text-gray-500 flex items-center gap-1">
        <MapPin className="w-4 h-4" />
        {form.location}
        {form.schedule_slots.length > 0 && ` · ${form.schedule_slots.join(' · ')}`}
      </p>
    </div>
  );
}
