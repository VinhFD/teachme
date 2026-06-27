import { NextRequest, NextResponse } from 'next/server';
import { applyCourseLocale, parseLocaleParam } from '@/lib/course-translations/apply-locale';
import { defaultLocale } from '@/lib/i18n/types';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const locale = parseLocaleParam(request.nextUrl.searchParams.get('locale')) ?? defaultLocale;

    const teacher = await prisma.teacherProfile.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        name: true,
        nationality: true,
        languages: true,
        skills: true,
        bio: true,
        avatar_url: true,
        intro_video_url: true,
        teaching_locations: true,
        available_teaching_slots: true,
        courses: {
          where: { is_published: true },
          select: {
            id: true,
            title: true,
            cover_image_url: true,
            expected_duration: true,
            language: true,
            course_overview: true,
            syllabus: true,
            learning_outcomes: true,
            teaching_method: true,
            source_locale: true,
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
                icon: true,
                source_locale: true,
                translations: true,
              },
            },
            translations: {
              select: {
                locale: true,
                title: true,
                course_overview: true,
                syllabus: true,
                learning_outcomes: true,
                teaching_method: true,
                expected_duration: true,
              },
            },
          },
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...teacher,
      courses: teacher.courses.map((course) => applyCourseLocale(course, locale)),
    });
  } catch (error: unknown) {
    console.error('Get teacher profile error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch teacher';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
