'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DataTableControls } from '@/components/dashboard/data-table-controls';
import { BookOpen, Plus, Edit, Eye, Trash2, CheckCircle2, XCircle, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { toastTranslationSync } from '@/lib/course-translations/toast-sync';
import { useTranslations } from '@/contexts/locale-context';

interface Course {
  id: string;
  title: string;
  category: {
    id: string;
    name: string;
    icon?: string;
  };
  is_published: boolean;
  created_at: string;
  updated_at: string;
  registrations: { id: string }[];
}

type StatusFilter = 'all' | 'published' | 'draft';
type CourseSort =
  | 'created_desc'
  | 'created_asc'
  | 'title_asc'
  | 'title_desc'
  | 'registrations_desc'
  | 'registrations_asc';

export default function CoursesPage() {
  const t = useTranslations();

  const courseSortOptions = useMemo(
    () => [
      { value: 'created_desc', label: t('course.dashboard.sort.createdDesc') },
      { value: 'created_asc', label: t('course.dashboard.sort.createdAsc') },
      { value: 'title_asc', label: t('course.dashboard.sort.titleAsc') },
      { value: 'title_desc', label: t('course.dashboard.sort.titleDesc') },
      { value: 'registrations_desc', label: t('course.dashboard.sort.registrationsDesc') },
      { value: 'registrations_asc', label: t('course.dashboard.sort.registrationsAsc') },
    ],
    [t]
  );

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<CourseSort>('created_desc');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/dashboard/courses');
      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }
      const data = await response.json();
      setCourses(data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load courses';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of courses) {
      map.set(c.category.id, c.category.name);
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ value: id, label: name }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi'));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let list = courses.filter((course) => {
      if (statusFilter === 'published' && !course.is_published) return false;
      if (statusFilter === 'draft' && course.is_published) return false;
      if (categoryFilter !== 'all' && course.category.id !== categoryFilter) return false;
      if (!query) return true;
      return (
        course.title.toLowerCase().includes(query) ||
        course.category.name.toLowerCase().includes(query)
      );
    });

    list = [...list].sort((a, b) => {
      const regA = a.registrations?.length ?? 0;
      const regB = b.registrations?.length ?? 0;
      switch (sortBy) {
        case 'created_asc':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'title_asc':
          return a.title.localeCompare(b.title, 'vi');
        case 'title_desc':
          return b.title.localeCompare(a.title, 'vi');
        case 'registrations_desc':
          return regB - regA;
        case 'registrations_asc':
          return regA - regB;
        case 'created_desc':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return list;
  }, [courses, searchQuery, statusFilter, categoryFilter, sortBy]);

  const hasActiveFilters =
    searchQuery !== '' || statusFilter !== 'all' || categoryFilter !== 'all' || sortBy !== 'created_desc';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setSortBy('created_desc');
  };

  const handleDelete = async (courseId: string, courseTitle: string) => {
    if (!confirm(t('course.dashboard.deleteConfirm', { title: courseTitle }))) {
      return;
    }

    try {
      const response = await fetch(`/api/dashboard/courses/${courseId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete course');
      }

      toast.success(t('course.dashboard.deleteSuccess'));
      fetchCourses();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete course';
      toast.error(message);
    }
  };

  const handleTogglePublish = async (courseId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/dashboard/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: !currentStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update course');
      }

      const data = await response.json();
      if (!currentStatus && data.translation_sync) {
        toastTranslationSync(t, toast, data.translation_sync, 'course.dashboard.publishSuccess');
      } else {
        toast.success(
          currentStatus ? t('course.dashboard.hideSuccess') : t('course.dashboard.publishSuccess')
        );
      }
      fetchCourses();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update course';
      toast.error(message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-content">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">{t('course.dashboard.title')}</h1>
          <p className="text-content mt-1">{t('course.dashboard.subtitle')}</p>
        </div>
        <Link href="/dashboard/courses/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            {t('course.dashboard.createNew')}
          </Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="w-16 h-16 text-content-subtle mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('course.dashboard.emptyTitle')}</h3>
            <p className="text-content mb-6">{t('course.dashboard.emptyDescription')}</p>
            <Link href="/dashboard/courses/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                {t('course.dashboard.createNew')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mb-6">
            <CardContent className="pt-6">
              <DataTableControls
                searchPlaceholder={t('course.dashboard.searchPlaceholder')}
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
                filters={[
                  {
                    id: 'course-status',
                    label: t('course.dashboard.statusFilter'),
                    value: statusFilter,
                    onChange: (v) => setStatusFilter(v as StatusFilter),
                    options: [
                      { value: 'all', label: t('common.all') },
                      { value: 'published', label: t('common.published') },
                      { value: 'draft', label: t('common.draft') },
                    ],
                  },
                  {
                    id: 'course-category',
                    label: t('course.dashboard.categoryFilter'),
                    value: categoryFilter,
                    onChange: setCategoryFilter,
                    options: [
                      { value: 'all', label: t('course.dashboard.allCategories') },
                      ...categoryOptions,
                    ],
                  },
                ]}
                sortValue={sortBy}
                sortOptions={courseSortOptions}
                onSortChange={(v) => setSortBy(v as CourseSort)}
                onReset={hasActiveFilters ? resetFilters : undefined}
                resultCount={filteredCourses.length}
                totalCount={courses.length}
              />
            </CardContent>
          </Card>

          {filteredCourses.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="w-16 h-16 text-content-subtle mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('course.dashboard.notFoundTitle')}</h3>
                <p className="text-content mb-4">{t('course.dashboard.notFoundDescription')}</p>
                {hasActiveFilters && (
                  <Button variant="outline" onClick={resetFilters}>
                    {t('common.resetFilters')}
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('course.dashboard.tableTitle')}</TableHead>
                    <TableHead>{t('course.dashboard.tableCategory')}</TableHead>
                    <TableHead>{t('course.dashboard.tableStatus')}</TableHead>
                    <TableHead>{t('course.dashboard.tableRegistrations')}</TableHead>
                    <TableHead>{t('course.dashboard.tableCreated')}</TableHead>
                    <TableHead className="text-right">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCourses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div className="font-medium text-blue-900">{course.title}</div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-content">
                          {course.category.icon} {course.category.name}
                        </span>
                      </TableCell>
                      <TableCell>
                        {course.is_published ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            {t('common.published')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            <XCircle className="w-3 h-3 mr-1" />
                            {t('common.draft')}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-content">
                          {t('course.dashboard.registrationCount', {
                            count: course.registrations?.length || 0,
                          })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-content">
                          {new Date(course.created_at).toLocaleDateString('vi-VN')}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link href={`/course/${course.id}`} target="_blank">
                            <Button variant="ghost" size="sm" title={t('common.view')} className="text-blue-700 hover:text-blue-800">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/courses/${course.id}/groups`}>
                            <Button variant="ghost" size="sm" title={t('course.dashboard.manageClassLms')} className="text-blue-700 hover:text-blue-800">
                              <GraduationCap className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/courses/${course.id}/edit`}>
                            <Button variant="ghost" size="sm" title={t('common.edit')} className="text-blue-700 hover:text-blue-800">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleTogglePublish(course.id, course.is_published)}
                            title={course.is_published ? t('common.hide') : t('common.publish')}
                            className="text-blue-700 hover:text-blue-800"
                          >
                            {course.is_published ? (
                              <XCircle className="w-4 h-4 text-content-muted" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(course.id, course.title)}
                            title={t('common.delete')}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
