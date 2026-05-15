'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, GraduationCap, MapPin } from 'lucide-react';
import { parseScheduleSlots } from '@/shared/study-group';
import { useTranslations } from '@/contexts/locale-context';

interface GroupRow {
  id: string;
  name: string;
  location: string;
  schedule_slots: string | null;
  is_open: boolean;
  _count?: { registrations: number };
}

export default function CourseGroupsPage() {
  const t = useTranslations();

  const params = useParams();
  const courseId = params.id as string;
  const [courseTitle, setCourseTitle] = useState('');
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [courseRes, groupsRes] = await Promise.all([
          fetch(`/api/dashboard/courses/${courseId}`),
          fetch(`/api/dashboard/courses/${courseId}/study-groups`),
        ]);
        if (courseRes.ok) {
          const course = await courseRes.json();
          setCourseTitle(course.title);
        }
        if (groupsRes.ok) {
          setGroups(await groupsRes.json());
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [courseId]);

  if (loading) {
    return <p className="text-gray-500">{t('common.loading')}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/classes">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('lms.classDetail.back')}
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-blue-900">{t('course.dashboard.groups.title')}</h1>
          <p className="text-gray-600">{courseTitle}</p>
        </div>
      </div>

      {groups.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-gray-600">
            <p>{t('course.dashboard.groups.empty')}</p>
            <Link href={`/dashboard/courses/${courseId}/edit`} className="inline-block mt-4">
              <Button>{t('course.dashboard.groups.editCourse')}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => {
            const slots = parseScheduleSlots(g.schedule_slots);
            return (
              <Card key={g.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{g.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {g.location}
                  </p>
                  {slots.length > 0 && (
                    <p className="text-xs text-gray-500">{slots.join(' · ')}</p>
                  )}
                  <p className="text-sm">
                    {g._count?.registrations ?? 0} {t('lms.studyGroups.studentsSuffix')} ·{' '}
                    {g.is_open
                      ? t('course.dashboard.groups.openRegistration')
                      : t('course.dashboard.groups.closedRegistration')}
                  </p>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/classes/${g.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        {t('course.dashboard.groups.classDetail')}
                      </Button>
                    </Link>
                    <Link href={`/dashboard/classes/${g.id}/sessions`} className="flex-1">
                      <Button className="w-full">
                        <GraduationCap className="w-4 h-4 mr-2" />
                        {t('course.dashboard.groups.manageSessions')}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
