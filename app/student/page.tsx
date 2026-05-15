'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, ClipboardList, MapPin, GraduationCap } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';
import { useSubmissionStatusLabel } from '@/lib/i18n/hooks';

interface RegistrationRow {
  id: string;
  learn_url: string | null;
  student_name: string;
  progress: { completed: number; total: number; percent: number };
  course: {
    id: string;
    title: string;
    expected_duration?: string;
    cover_image_url?: string;
    teacher?: { name?: string };
    category?: { name: string; icon?: string };
  };
  study_group?: { name: string; location: string } | null;
}

export default function StudentDashboardPage() {
  const t = useTranslations();
  const submissionStatusLabel = useSubmissionStatusLabel();
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [assignments, setAssignments] = useState<
    {
      id: string;
      title: string;
      course_title: string;
      due_at: string | null;
      learn_url: string | null;
      submission: { status: string; score: number | null } | null;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [regRes, asgRes] = await Promise.all([
          fetch('/api/student/registrations'),
          fetch('/api/student/assignments'),
        ]);
        if (regRes.ok) setRegistrations(await regRes.json());
        if (asgRes.ok) setAssignments(await asgRes.json());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900">{t('student.dashboard.title')}</h1>
        <p className="text-blue-600 mt-1">{t('student.dashboard.subtitle')}</p>
      </div>

      {assignments.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5" />
              {t('student.dashboard.assignments', { count: assignments.length })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {assignments.slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 border-b last:border-0"
              >
                <div>
                  <p className="font-medium text-sm">{a.title}</p>
                  <p className="text-xs text-gray-500">{a.course_title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">
                    {a.submission
                      ? submissionStatusLabel(a.submission.status)
                      : submissionStatusLabel('not_submitted')}
                    {a.submission?.score != null &&
                      ` · ${t('student.dashboard.scorePoints', { score: a.submission.score })}`}
                  </span>
                  {a.learn_url && (
                    <Link href={a.learn_url}>
                      <Button size="sm" variant="outline">
                        {t('student.dashboard.submitOrView')}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {registrations.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookOpen className="w-16 h-16 text-blue-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('student.dashboard.emptyTitle')}</h3>
            <p className="text-blue-600 mb-6">{t('student.dashboard.emptyDescription')}</p>
            <Link href="/">
              <Button>{t('common.exploreCourses')}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {registrations.map((reg) => (
            <Card key={reg.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-2 text-sm text-blue-600 mb-1">
                  {reg.course.category?.icon} {reg.course.category?.name}
                </div>
                <CardTitle className="text-lg">{reg.course.title}</CardTitle>
                <CardDescription>
                  {t('student.dashboard.teacherPrefix')} {reg.course.teacher?.name || t('common.dash')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {reg.study_group && (
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {reg.study_group.name} — {reg.study_group.location}
                  </p>
                )}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{t('common.progress')}</span>
                    <span className="font-medium text-blue-700">
                      {t('student.dashboard.progressSessions', {
                        completed: reg.progress.completed,
                        total: reg.progress.total,
                        percent: reg.progress.percent,
                      })}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${reg.progress.percent}%` }}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  {reg.learn_url && (
                    <Link href={reg.learn_url} className="flex-1">
                      <Button className="w-full">
                        <GraduationCap className="w-4 h-4 mr-2" />
                        {t('student.dashboard.enterClass')}
                      </Button>
                    </Link>
                  )}
                  <Link href={`/course/${reg.course.id}`}>
                    <Button variant="outline">{t('student.dashboard.courseDetails')}</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
