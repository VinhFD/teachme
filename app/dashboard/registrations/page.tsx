'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DataTableControls } from '@/components/dashboard/data-table-controls';
import { FileText, Calendar, Phone, MapPin, User } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

interface Registration {
  id: string;
  student_name: string;
  phone: string;
  student_location: string;
  note?: string;
  available_time_slots?: string;
  created_at: string;
  course: {
    id: string;
    title: string;
    category: {
      name: string;
      icon?: string;
    };
  };
  study_group?: {
    id: string;
    name: string;
    location: string;
  } | null;
}

type GroupFilter = 'all' | 'with_group' | 'without_group';
type RegistrationSort =
  | 'created_desc'
  | 'created_asc'
  | 'student_asc'
  | 'student_desc'
  | 'course_asc'
  | 'course_desc';

export default function RegistrationsPage() {
  const t = useTranslations();

  const sortOptions = useMemo(
    () => [
      { value: 'created_desc', label: t('dashboard.registrations.sort.createdDesc') },
      { value: 'created_asc', label: t('dashboard.registrations.sort.createdAsc') },
      { value: 'student_asc', label: t('dashboard.registrations.sort.studentAsc') },
      { value: 'student_desc', label: t('dashboard.registrations.sort.studentDesc') },
      { value: 'course_asc', label: t('dashboard.registrations.sort.courseAsc') },
      { value: 'course_desc', label: t('dashboard.registrations.sort.courseDesc') },
    ],
    [t]
  );

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [sortBy, setSortBy] = useState<RegistrationSort>('created_desc');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/dashboard/registrations');
      if (!response.ok) {
        throw new Error('Failed to fetch registrations');
      }
      const data = await response.json();
      setRegistrations(data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const courseOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of registrations) {
      map.set(r.course.id, r.course.title);
    }
    return Array.from(map.entries())
      .map(([id, title]) => ({ value: id, label: title }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi'));
  }, [registrations]);

  const filteredRegistrations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let list = registrations.filter((reg) => {
      if (courseFilter !== 'all' && reg.course.id !== courseFilter) return false;
      if (groupFilter === 'with_group' && !reg.study_group) return false;
      if (groupFilter === 'without_group' && reg.study_group) return false;
      if (!query) return true;
      return (
        reg.student_name.toLowerCase().includes(query) ||
        reg.phone.includes(query) ||
        reg.course.title.toLowerCase().includes(query) ||
        reg.student_location.toLowerCase().includes(query) ||
        (reg.study_group?.name.toLowerCase().includes(query) ?? false)
      );
    });

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case 'created_asc':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'student_asc':
          return a.student_name.localeCompare(b.student_name, 'vi');
        case 'student_desc':
          return b.student_name.localeCompare(a.student_name, 'vi');
        case 'course_asc':
          return a.course.title.localeCompare(b.course.title, 'vi');
        case 'course_desc':
          return b.course.title.localeCompare(a.course.title, 'vi');
        case 'created_desc':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return list;
  }, [registrations, searchQuery, courseFilter, groupFilter, sortBy]);

  const hasActiveFilters =
    searchQuery !== '' ||
    courseFilter !== 'all' ||
    groupFilter !== 'all' ||
    sortBy !== 'created_desc';

  const resetFilters = () => {
    setSearchQuery('');
    setCourseFilter('all');
    setGroupFilter('all');
    setSortBy('created_desc');
  };

  const parseTimeSlots = (slots?: string) => {
    if (!slots) return [];
    try {
      return JSON.parse(slots);
    } catch {
      return [];
    }
  };

  const hasAnyData = registrations.length > 0;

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
          <h1 className="text-3xl font-bold text-blue-900">{t('dashboard.registrations.title')}</h1>
          <p className="text-content mt-1">{t('dashboard.registrations.subtitle')}</p>
        </div>
      </div>

      {!hasAnyData ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-16 h-16 text-content-subtle mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('dashboard.registrations.emptyTitle')}</h3>
            <p className="text-content">{t('dashboard.registrations.emptyDescription')}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mb-6">
            <CardContent className="pt-6">
              <DataTableControls
                searchPlaceholder={t('dashboard.registrations.searchPlaceholder')}
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
                filters={[
                  {
                    id: 'reg-course',
                    label: t('dashboard.registrations.courseFilter'),
                    value: courseFilter,
                    onChange: setCourseFilter,
                    options: [
                      { value: 'all', label: t('dashboard.registrations.allCourses') },
                      ...courseOptions,
                    ],
                  },
                  {
                    id: 'reg-group',
                    label: t('dashboard.registrations.groupFilter'),
                    value: groupFilter,
                    onChange: (v) => setGroupFilter(v as GroupFilter),
                    options: [
                      { value: 'all', label: t('common.all') },
                      { value: 'with_group', label: t('dashboard.registrations.withGroup') },
                      { value: 'without_group', label: t('dashboard.registrations.withoutGroup') },
                    ],
                  },
                ]}
                sortValue={sortBy}
                sortOptions={sortOptions}
                onSortChange={(v) => setSortBy(v as RegistrationSort)}
                onReset={hasActiveFilters ? resetFilters : undefined}
                resultCount={filteredRegistrations.length}
                totalCount={registrations.length}
              />
            </CardContent>
          </Card>

          {filteredRegistrations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-16 h-16 text-content-subtle mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('dashboard.registrations.notFoundTitle')}</h3>
                <p className="text-content mb-4">{t('dashboard.registrations.notFoundDescription')}</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-sm font-medium text-blue-700 hover:text-blue-900 underline"
                  >
                    {t('common.resetFilters')}
                  </button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>
                  {t('dashboard.registrations.showingRegistrations', {
                    count: filteredRegistrations.length,
                  })}
                  {filteredRegistrations.length !== registrations.length &&
                    ` / ${registrations.length}`}
                </CardTitle>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('dashboard.registrations.tableStudent')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableCourse')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableGroup')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableContact')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableAddress')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableSchedule')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableRegisteredAt')}</TableHead>
                    <TableHead>{t('dashboard.registrations.tableNote')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((registration) => {
                    const timeSlots = parseTimeSlots(registration.available_time_slots);

                    return (
                      <TableRow key={registration.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4 text-content" />
                            <span className="font-medium">{registration.student_name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{registration.course.title}</div>
                            <div className="text-sm text-content">
                              {registration.course.category.icon} {registration.course.category.name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {registration.study_group ? (
                            <div>
                              <div className="font-medium text-sm">{registration.study_group.name}</div>
                              <div className="text-xs text-content">{registration.study_group.location}</div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">{t('common.dash')}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1 text-content">
                            <Phone className="w-4 h-4" />
                            <span>{registration.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1 text-content">
                            <MapPin className="w-4 h-4" />
                            <span>{registration.student_location}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {timeSlots.length > 0 ? (
                            <div className="space-y-1">
                              {timeSlots.map((slot: string, index: number) => (
                                <div key={index} className="flex items-center text-sm text-content">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {slot}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-content-muted">{t('dashboard.registrations.noSchedule')}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-content">
                            {new Date(registration.created_at).toLocaleDateString('vi-VN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </TableCell>
                        <TableCell>
                          {registration.note ? (
                            <div className="max-w-xs">
                              <p className="text-sm text-content line-clamp-2">{registration.note}</p>
                            </div>
                          ) : (
                            <span className="text-sm text-content-muted">-</span>
                          )}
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
