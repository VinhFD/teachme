'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TimeSlotPicker } from '@/components/shared/time-slot-picker';
import { parseScheduleSlots } from '@/shared/study-group';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Plus, Trash2, Calendar, Settings } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

interface StudyGroupRow {
  id: string;
  name: string;
  description: string | null;
  location: string;
  schedule_slots: string | null;
  max_students: number | null;
  is_open: boolean;
  _count?: { registrations: number };
}

interface StudyGroupsManagerProps {
  courseId: string;
}

const emptyForm = {
  name: '',
  description: '',
  location: '',
  schedule_slots: [] as string[],
  max_students: '',
  is_open: true,
};

export function StudyGroupsManager({ courseId }: StudyGroupsManagerProps) {
  const t = useTranslations();
  const [groups, setGroups] = useState<StudyGroupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadGroups = useCallback(async () => {
    try {
      const res = await fetch(`/api/dashboard/courses/${courseId}/study-groups`);
      if (!res.ok) throw new Error('Failed to load study groups');
      setGroups(await res.json());
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.studyGroups.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [courseId, t]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleCreate = async () => {
    if (!form.name.trim() || !form.location.trim()) {
      toast.error(t('lms.studyGroups.errNameLocation'));
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/dashboard/courses/${courseId}/study-groups`, {
        method: 'POST',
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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Create failed');
      toast.success(t('lms.studyGroups.createSuccess'));
      setForm(emptyForm);
      loadGroups();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.studyGroups.createFailed'));
    } finally {
      setSaving(false);
    }
  };

  const toggleOpen = async (group: StudyGroupRow) => {
    try {
      const res = await fetch(`/api/dashboard/courses/${courseId}/study-groups/${group.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_open: !group.is_open }),
      });
      if (!res.ok) throw new Error('Update failed');
      loadGroups();
    } catch {
      toast.error(t('lms.studyGroups.updateFailed'));
    }
  };

  const handleDelete = async (groupId: string) => {
    if (!confirm(t('lms.studyGroups.deleteConfirm'))) return;
    try {
      const res = await fetch(`/api/dashboard/courses/${courseId}/study-groups/${groupId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success(t('lms.studyGroups.deleteSuccess'));
      loadGroups();
    } catch {
      toast.error(t('assignments.teacher.deleteFailed'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>{t('lms.studyGroups.title')}</CardTitle>
            <CardDescription>{t('lms.studyGroups.description')}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 border border-gray-200 rounded-lg p-4 bg-gray-50">
          <Input
            placeholder={t('lms.studyGroups.namePlaceholder')}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            placeholder={t('lms.studyGroups.locationPlaceholder')}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <Input
            className="sm:col-span-2"
            placeholder={t('lms.studyGroups.descriptionPlaceholder')}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input
            type="number"
            min={1}
            placeholder={t('lms.studyGroups.maxStudentsPlaceholder')}
            value={form.max_students}
            onChange={(e) => setForm({ ...form, max_students: e.target.value })}
          />
          <div className="sm:col-span-2">
            <TimeSlotPicker
              value={form.schedule_slots}
              onChange={(slots) => setForm({ ...form, schedule_slots: slots })}
              label={t('lms.studyGroups.scheduleSuggested')}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="button" onClick={handleCreate} disabled={saving}>
              <Plus className="w-4 h-4 mr-2" />
              {t('lms.studyGroups.addGroup')}
            </Button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">{t('lms.studyGroups.loading')}</p>
        ) : groups.length === 0 ? (
          <p className="text-sm text-gray-500">{t('lms.studyGroups.empty')}</p>
        ) : (
          <ul className="space-y-3">
            {groups.map((group) => {
              const slots = parseScheduleSlots(group.schedule_slots);
              const enrolled = group._count?.registrations ?? 0;
              const full = group.max_students != null && enrolled >= group.max_students;
              return (
                <li
                  key={group.id}
                  className="border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{group.name}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="font-medium">{t('lms.studyGroups.locationLabel')}</span>{' '}
                      {group.location}
                    </p>
                    {slots.length > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">{t('lms.studyGroups.scheduleLabel')}</span>{' '}
                        {slots.join(' · ')}
                      </p>
                    )}
                    <p className="text-sm text-gray-500 mt-1">
                      {enrolled}
                      {group.max_students != null ? ` / ${group.max_students}` : ''}{' '}
                      {t('lms.studyGroups.studentsSuffix')}
                      {full ? t('lms.studyGroups.full') : ''}
                      {!group.is_open ? t('lms.studyGroups.registrationClosed') : ''}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Link href={`/dashboard/classes/${group.id}`}>
                      <Button type="button" variant="outline" size="sm" className="w-full min-w-[120px]">
                        <Settings className="w-4 h-4 mr-1" />
                        {t('lms.studyGroups.manageClass')}
                      </Button>
                    </Link>
                    <Link href={`/dashboard/classes/${group.id}/sessions`}>
                      <Button type="button" size="sm" className="w-full min-w-[120px]">
                        <Calendar className="w-4 h-4 mr-1" />
                        {t('lms.studyGroups.sessions')}
                      </Button>
                    </Link>
                    <div className="flex gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => toggleOpen(group)}>
                        {group.is_open ? t('lms.studyGroups.close') : t('lms.studyGroups.open')}
                      </Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleDelete(group.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
