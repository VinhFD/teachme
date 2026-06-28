'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DataTableControls } from '@/components/dashboard/data-table-controls';
import { parseScheduleSlots } from '@/shared/study-group';
import { normalizeSessionCount } from '@/shared/syllabus';
import {
  Calendar,
  ClipboardList,
  GraduationCap,
  Plus,
  Settings,
  Users,
  MapPin,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';
import { TimeSlotPicker } from '@/components/shared/time-slot-picker';
import { useTranslations } from '@/contexts/locale-context';

interface StudyGroupListItem {
  id: string;
  name: string;
  location: string;
  schedule_slots: string | null;
  max_students: number | null;
  is_open: boolean;
  created_at: string;
  course: { id: string; title: string; session_count: number };
  _count: { registrations: number };
  completed_sessions: number;
}

interface CourseOption {
  id: string;
  title: string;
}

type StatusFilter = 'all' | 'open' | 'closed';
type ClassSort =
  | 'created_desc'
  | 'created_asc'
  | 'name_asc'
  | 'name_desc'
  | 'students_desc'
  | 'students_asc';

const emptyCreateForm = {
  course_id: '',
  name: '',
  location: '',
  description: '',
  schedule_slots: [] as string[],
  max_students: '',
  is_open: true,
};

export default function ClassesPage() {
  const t = useTranslations();

  const sortOptions = useMemo(
    () => [
      { value: 'created_desc', label: t('lms.classes.sort.createdDesc') },
      { value: 'created_asc', label: t('lms.classes.sort.createdAsc') },
      { value: 'name_asc', label: t('lms.classes.sort.nameAsc') },
      { value: 'name_desc', label: t('lms.classes.sort.nameDesc') },
      { value: 'students_desc', label: t('lms.classes.sort.studentsDesc') },
      { value: 'students_asc', label: t('lms.classes.sort.studentsAsc') },
    ],
    [t]
  );

  const [groups, setGroups] = useState<StudyGroupListItem[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState(emptyCreateForm);
  const [creating, setCreating] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<ClassSort>('created_desc');

  const load = useCallback(async () => {
    try {
      const [groupsRes, coursesRes] = await Promise.all([
        fetch('/api/dashboard/study-groups'),
        fetch('/api/dashboard/courses'),
      ]);
      if (groupsRes.ok) setGroups(await groupsRes.json());
      if (coursesRes.ok) {
        const data = await coursesRes.json();
        setCourses(data.map((c: { id: string; title: string }) => ({ id: c.id, title: c.title })));
      }
    } catch {
      toast.error(t('lms.classes.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  const courseOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of groups) {
      map.set(g.course.id, g.course.title);
    }
    for (const c of courses) {
      map.set(c.id, c.title);
    }
    return Array.from(map.entries())
      .map(([id, title]) => ({ value: id, label: title }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi'));
  }, [groups, courses]);

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let list = groups.filter((g) => {
      if (courseFilter !== 'all' && g.course.id !== courseFilter) return false;
      if (statusFilter === 'open' && !g.is_open) return false;
      if (statusFilter === 'closed' && g.is_open) return false;
      if (!query) return true;
      return (
        g.name.toLowerCase().includes(query) ||
        g.location.toLowerCase().includes(query) ||
        g.course.title.toLowerCase().includes(query)
      );
    });

    list = [...list].sort((a, b) => {
      const studentsA = a._count.registrations;
      const studentsB = b._count.registrations;
      switch (sortBy) {
        case 'created_asc':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'name_asc':
          return a.name.localeCompare(b.name, 'vi');
        case 'name_desc':
          return b.name.localeCompare(a.name, 'vi');
        case 'students_desc':
          return studentsB - studentsA;
        case 'students_asc':
          return studentsA - studentsB;
        case 'created_desc':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return list;
  }, [groups, searchQuery, courseFilter, statusFilter, sortBy]);

  const hasActiveFilters =
    searchQuery !== '' ||
    courseFilter !== 'all' ||
    statusFilter !== 'all' ||
    sortBy !== 'created_desc';

  const resetFilters = () => {
    setSearchQuery('');
    setCourseFilter('all');
    setStatusFilter('all');
    setSortBy('created_desc');
  };

  const handleCreate = async () => {
    if (!createForm.course_id) {
      toast.error(t('lms.classes.selectCourse'));
      return;
    }
    if (!createForm.name.trim() || !createForm.location.trim()) {
      toast.error(t('lms.classes.errNameLocation'));
      return;
    }
    setCreating(true);
    try {
      const res = await fetch(`/api/dashboard/courses/${createForm.course_id}/study-groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: createForm.name,
          description: createForm.description,
          location: createForm.location,
          schedule_slots: createForm.schedule_slots,
          max_students: createForm.max_students ? Number(createForm.max_students) : null,
          is_open: createForm.is_open,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Create failed');
      toast.success(t('lms.classes.createSuccess'));
      setCreateForm(emptyCreateForm);
      setShowCreate(false);
      load();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.classes.createFailed'));
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
        <p className="mt-4 text-content w-full text-center">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">{t('lms.classes.title')}</h1>
          <p className="text-content mt-1">{t('lms.classes.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          {courses.length > 0 && (
            <Button onClick={() => setShowCreate(!showCreate)} variant={showCreate ? 'outline' : 'default'}>
              <Plus className="w-4 h-4 mr-2" />
              {showCreate ? t('lms.classes.closeForm') : t('lms.classes.createNew')}
            </Button>
          )}
          <Link href="/dashboard/courses">
            <Button variant="outline">
              <BookOpen className="w-4 h-4 mr-2" />
              {t('lms.classes.manageCourses')}
            </Button>
          </Link>
        </div>
      </div>

      {showCreate && courses.length > 0 && (
        <Card className="mb-6">
          <CardContent className="pt-6 space-y-4">
            <h2 className="font-semibold text-blue-900">{t('lms.classes.createFormTitle')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-content mb-1">
                  {t('lms.classes.courseLabel')}
                </label>
                <select
                  value={createForm.course_id}
                  onChange={(e) => setCreateForm({ ...createForm, course_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">{t('lms.classes.selectCoursePlaceholder')}</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                placeholder={t('lms.classes.namePlaceholder')}
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              />
              <Input
                placeholder={t('lms.classes.locationPlaceholder')}
                value={createForm.location}
                onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })}
              />
              <Input
                type="number"
                min={1}
                placeholder={t('lms.classes.maxStudentsPlaceholder')}
                value={createForm.max_students}
                onChange={(e) => setCreateForm({ ...createForm, max_students: e.target.value })}
              />
              <Input
                className="sm:col-span-2"
                placeholder={t('lms.classes.descriptionPlaceholder')}
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              />
              <div className="sm:col-span-2">
                <TimeSlotPicker
                  value={createForm.schedule_slots}
                  onChange={(slots) => setCreateForm({ ...createForm, schedule_slots: slots })}
                  label={t('lms.classes.schedule')}
                />
              </div>
            </div>
            <Button onClick={handleCreate} disabled={creating}>
              {creating ? t('lms.classes.creating') : t('lms.classes.create')}
            </Button>
          </CardContent>
        </Card>
      )}

      {groups.length === 0 && courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <GraduationCap className="w-16 h-16 text-content-subtle mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('lms.classes.noCoursesTitle')}</h3>
            <p className="text-content mb-6">{t('lms.classes.noCoursesDesc')}</p>
            <Link href="/dashboard/courses/new">
              <Button>{t('lms.classes.createCourse')}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : groups.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <GraduationCap className="w-16 h-16 text-content-subtle mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('lms.classes.emptyTitle')}</h3>
            <p className="text-content mb-6">{t('lms.classes.emptyDesc')}</p>
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {t('lms.classes.createNew')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mb-6">
            <CardContent className="pt-6">
              <DataTableControls
                searchPlaceholder={t('lms.classes.searchPlaceholder')}
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
                filters={[
                  {
                    id: 'class-course',
                    label: t('lms.classes.courseLabel'),
                    value: courseFilter,
                    onChange: setCourseFilter,
                    options: [{ value: 'all', label: t('lms.classes.allCourses') }, ...courseOptions],
                  },
                  {
                    id: 'class-status',
                    label: t('lms.classes.registrationFilter'),
                    value: statusFilter,
                    onChange: (v) => setStatusFilter(v as StatusFilter),
                    options: [
                      { value: 'all', label: t('common.all') },
                      { value: 'open', label: t('common.open') },
                      { value: 'closed', label: t('common.closedRegistration') },
                    ],
                  },
                ]}
                sortValue={sortBy}
                sortOptions={sortOptions}
                onSortChange={(v) => setSortBy(v as ClassSort)}
                onReset={hasActiveFilters ? resetFilters : undefined}
                resultCount={filteredGroups.length}
                totalCount={groups.length}
              />
            </CardContent>
          </Card>

          {filteredGroups.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-content">
                {t('lms.classes.notFound')}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('lms.classes.tableClass')}</TableHead>
                    <TableHead>{t('lms.classes.tableCourse')}</TableHead>
                    <TableHead>{t('lms.classes.tableLocation')}</TableHead>
                    <TableHead>{t('lms.classes.tableStudents')}</TableHead>
                    <TableHead>{t('lms.classes.tableProgress')}</TableHead>
                    <TableHead>{t('lms.classes.tableStatus')}</TableHead>
                    <TableHead className="text-right">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGroups.map((g) => {
                    const slots = parseScheduleSlots(g.schedule_slots);
                    const totalSessions = normalizeSessionCount(g.course.session_count);
                    const enrolled = g._count.registrations;
                    const full = g.max_students != null && enrolled >= g.max_students;

                    return (
                      <TableRow key={g.id}>
                        <TableCell>
                          <div className="font-medium text-blue-900">{g.name}</div>
                          {slots.length > 0 && (
                            <p className="text-xs text-gray-500 mt-0.5">{slots.join(' · ')}</p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/dashboard/courses/${g.course.id}/edit`}
                            className="text-sm text-content hover:underline"
                          >
                            {g.course.title}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600 flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {g.location}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm flex items-center gap-1">
                            <Users className="w-3 h-3 text-content-muted" />
                            {enrolled}
                            {g.max_students != null ? ` / ${g.max_students}` : ''}
                            {full && (
                              <span className="text-xs text-amber-600 ml-1">{t('common.full')}</span>
                            )}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">
                            {t('lms.classes.progressSessions', {
                              completed: g.completed_sessions,
                              total: totalSessions,
                            })}
                          </span>
                        </TableCell>
                        <TableCell>
                          {g.is_open ? (
                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                              {t('common.openRegistration')}
                            </span>
                          ) : (
                            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                              {t('common.closedRegistration')}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link href={`/dashboard/classes/${g.id}`}>
                              <Button variant="ghost" size="sm" title={t('lms.classes.classDetailTitle')}>
                                <Settings className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Link href={`/dashboard/classes/${g.id}/sessions`}>
                              <Button variant="ghost" size="sm" title={t('lms.classes.sessionsTitle')}>
                                <Calendar className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Link href={`/dashboard/classes/${g.id}/assignments`}>
                              <Button variant="ghost" size="sm" title={t('lms.classes.assignmentsTitle')}>
                                <ClipboardList className="w-4 h-4" />
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
