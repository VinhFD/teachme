'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { getAttendanceStatusLabel } from '@/shared/lms';
import { useTranslations, useLocale } from '@/contexts/locale-context';
import { CheckCircle2, Circle, MapPin } from 'lucide-react';
import { StudentClassroomPanel } from '@/components/learn/student-classroom-panel';
import { StudentMeetingJoin } from '@/components/learn/student-meeting-join';

interface LearnData {
  student_name: string;
  course: { title: string; expected_duration?: string; teacher?: { name?: string } };
  study_group?: { name: string; location: string } | null;
  syllabus: { buoi: number; noiDung: string; nguPhap: string }[];
  sessions: {
    session_number: number;
    completed: boolean;
    session_date: string | null;
    status: string | null;
  }[];
  progress: { completed: number; total: number; percent: number };
}

export default function StudentLearnPage() {
  const t = useTranslations();
  const { messages } = useLocale();
  const statusLabel = (status: string | null) =>
    status
      ? getAttendanceStatusLabel(status, messages.lms.attendance)
      : messages.lms.notAttended;

  const params = useParams();
  const token = params.token as string;
  const [data, setData] = useState<LearnData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSession, setActiveSession] = useState(1);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/learn/${token}`);
        if (!res.ok) throw new Error(t('learn.loadFailed'));
        const json = await res.json();
        setData(json);
        const first = json.sessions?.[0]?.session_number;
        if (first) setActiveSession(first);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : t('learn.loadError'));
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {loading ? (
          <p className="text-center text-gray-500">{t('common.loading')}</p>
        ) : error || !data ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-red-600">{error || t('common.noData')}</p>
              <Link href="/" className="text-content text-sm mt-4 inline-block">
                {t('common.backToHome')}
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-sm text-content">{t('common.hello', { name: data.student_name })}</p>
              <h1 className="text-2xl font-bold text-blue-900 mt-1">{data.course.title}</h1>
              {data.study_group && (
                <p className="text-gray-600 mt-2 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {data.study_group.name} — {data.study_group.location}
                </p>
              )}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{t('learn.progressTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-blue-700">{data.progress.percent}%</p>
                <p className="text-sm text-gray-500 mb-3">
                  {t('learn.progressCompleted', {
                    completed: data.progress.completed,
                    total: data.progress.total,
                  })}
                </p>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all"
                    style={{ width: `${data.progress.percent}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            {data.study_group && (
              <>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">{t('learn.viewSessionMaterials')}</label>
                  <select
                    value={activeSession}
                    onChange={(e) => setActiveSession(Number(e.target.value))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm"
                  >
                    {data.sessions.map((s) => (
                      <option key={s.session_number} value={s.session_number}>
                        {t('learn.sessionOption', { number: s.session_number })}
                      </option>
                    ))}
                  </select>
                </div>
                <StudentMeetingJoin token={token} sessionNumber={activeSession} />
                <StudentClassroomPanel token={token} activeSession={activeSession} />
              </>
            )}

            <Card>
              <CardHeader>
                <CardTitle>{t('learn.syllabusTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[520px] overflow-y-auto">
                {data.sessions.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    {t('learn.noSessions')}
                  </p>
                ) : (
                  data.sessions.map((session) => {
                    const row = data.syllabus.find((s) => s.buoi === session.session_number);
                    return (
                      <div
                        key={session.session_number}
                        className={`border rounded-lg p-4 ${
                          session.completed ? 'border-green-200 bg-green-50/50' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {session.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">
                              {t('learn.sessionNumber', { number: session.session_number })}
                              {session.status && (
                                <span className="ml-2 text-xs font-normal text-content">
                                  · {statusLabel(session.status)}
                                </span>
                              )}
                            </p>
                            {row?.noiDung && (
                              <p className="text-sm text-gray-600 mt-1">{row.noiDung}</p>
                            )}
                            {row?.nguPhap && (
                              <p className="text-xs text-gray-500 mt-1">
                                {t('common.grammar')}: {row.nguPhap}
                              </p>
                            )}
                            {session.session_date && (
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(session.session_date).toLocaleDateString('vi-VN')}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
