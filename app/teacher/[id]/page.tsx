'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  MapPin,
  Globe,
  Sparkles,
  Clock,
  BookOpen,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { RichContentViewer } from '@/components/shared/rich-content-viewer';
import { CourseCover } from '@/components/shared/course-cover';
import { useLocale, useTranslations } from '@/contexts/locale-context';
import {
  getVideoEmbedUrl,
  parseBioBlocks,
  parseStringArray,
  parseLocalizedString,
} from '@/lib/teacher-profile';

interface TeacherCourse {
  id: string;
  title: string;
  cover_image_url?: string | null;
  expected_duration?: string | null;
  language?: string | null;
  course_overview?: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    icon?: string | null;
  };
}

interface TeacherProfile {
  id: string;
  name?: string | null;
  nationality?: string | null;
  languages?: string | null;
  skills?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  intro_video_url?: string | null;
  teaching_locations?: string | null;
  available_teaching_slots?: string | null;
  courses: TeacherCourse[];
}

function TagList({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export default function TeacherProfilePage() {
  const params = useParams();
  const teacherId = params.id as string;
  const { locale } = useLocale();
  const t = useTranslations();

  const [teacher, setTeacher] = useState<TeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const response = await fetch(`/api/teachers/${teacherId}?locale=${locale}`);
        if (response.status === 404) {
          setNotFound(true);
          return;
        }
        if (!response.ok) throw new Error('Failed to fetch teacher');
        setTeacher(await response.json());
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTeacher();
  }, [teacherId, locale]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-content">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (notFound || !teacher) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicHeader showBackButton backHref="/" backLabel={t('common.backToHome')} />
        <main className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">{t('pages.teacher.notFoundTitle')}</h1>
          <p className="text-content mb-6">{t('pages.teacher.notFoundDesc')}</p>
          <Link href="/">
            <Button>{t('common.backToHome')}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const languages = parseStringArray(teacher.languages, locale);
  const skills = parseStringArray(teacher.skills, locale);
  const locations = parseStringArray(teacher.teaching_locations, locale);
  const slots = parseStringArray(teacher.available_teaching_slots, locale);
  const bioBlocks = parseBioBlocks(teacher.bio, locale);
  const nationality = parseLocalizedString(teacher.nationality, locale);
  const videoEmbedUrl = teacher.intro_video_url ? getVideoEmbedUrl(teacher.intro_video_url) : null;
  const displayName = teacher.name || t('common.defaultTeacherName');

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader showBackButton backHref="/" backLabel={t('common.backToHome')} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <section className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-28 sm:h-36" />
          <div className="px-6 pb-6 -mt-14 sm:-mt-16">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {teacher.avatar_url ? (
                <img
                  src={teacher.avatar_url}
                  alt={displayName}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-4 border-white object-cover shadow-md"
                />
              ) : (
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-4 border-white bg-blue-100 flex items-center justify-center shadow-md">
                  <User className="w-14 h-14 text-content" />
                </div>
              )}
              <div className="pb-1">
                <p className="text-sm font-medium text-content uppercase tracking-wide">
                  {t('pages.teacher.badge')}
                </p>
                <h1 className="text-3xl font-bold text-blue-900">{displayName}</h1>
                {nationality && (
                  <p className="text-content mt-1 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {nationality}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {bioBlocks && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('pages.teacher.about')}</CardTitle>
                </CardHeader>
                <CardContent className="text-blue-700">
                  <RichContentViewer content={bioBlocks} />
                </CardContent>
              </Card>
            )}

            {teacher.intro_video_url && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('pages.teacher.introVideo')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {videoEmbedUrl ? (
                    <div className="aspect-video rounded-lg overflow-hidden bg-black">
                      <iframe
                        src={videoEmbedUrl}
                        title={t('pages.teacher.introVideo')}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <a
                      href={teacher.intro_video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-content hover:text-blue-800 font-medium"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {t('pages.teacher.watchVideo')}
                    </a>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {languages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Globe className="w-5 h-5" />
                    {t('pages.teacher.languages')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TagList items={languages} />
                </CardContent>
              </Card>
            )}

            {skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="w-5 h-5" />
                    {t('pages.teacher.skills')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TagList items={skills} />
                </CardContent>
              </Card>
            )}

            {locations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="w-5 h-5" />
                    {t('pages.teacher.locations')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TagList items={locations} />
                </CardContent>
              </Card>
            )}

            {slots.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-5 h-5" />
                    {t('pages.teacher.availability')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {slots.map((slot) => (
                      <li key={slot} className="text-sm text-blue-700 bg-blue-50 rounded-lg px-3 py-2">
                        {slot}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
                <BookOpen className="w-6 h-6" />
                {t('pages.teacher.coursesTitle')}
              </h2>
              <p className="text-content mt-1">{t('pages.teacher.coursesSubtitle')}</p>
            </div>
          </div>

          {teacher.courses.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-content">
                {t('pages.teacher.noCourses')}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teacher.courses.map((course) => (
                <Card key={course.id} className="relative hover:shadow-lg transition-shadow overflow-hidden cursor-pointer">
                  <Link
                    href={`/course/${course.id}`}
                    className="absolute inset-0 z-0"
                    aria-label={course.title}
                  />
                  <div className="relative z-10 pointer-events-none">
                  <CourseCover
                    title={course.title}
                    coverImageUrl={course.cover_image_url}
                    categoryIcon={course.category.icon ?? undefined}
                    variant="card"
                  />
                  <CardHeader>
                    <span className="text-xs font-medium text-blue-800 bg-blue-50 px-2 py-1 rounded w-fit">
                      {course.category.icon} {course.category.name}
                    </span>
                    <CardTitle className="text-lg line-clamp-2 mt-2">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {(() => {
                        if (!course.course_overview) return t('common.qualityCourseFallback');
                        try {
                          const blocks = JSON.parse(course.course_overview);
                          const first = Array.isArray(blocks)
                            ? blocks.find((b: { type?: string; content?: string }) => b.type === 'text')
                            : null;
                          if (first?.content) {
                            return (
                              first.content.slice(0, 100) + (first.content.length > 100 ? '...' : '')
                            );
                          }
                        } catch {
                          return course.course_overview;
                        }
                        return t('common.qualityCourseFallback');
                      })()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-content">
                      {course.expected_duration && (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-2" />
                          {course.expected_duration}
                        </div>
                      )}
                      {course.language && (
                        <div>{t('common.languageLabel', { language: course.language })}</div>
                      )}
                    </div>
                  </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
