import { NextRequest, NextResponse } from 'next/server';
import { applyCourseLocale, parseLocaleParam } from '@/lib/course-translations/apply-locale';
import { defaultLocale } from '@/lib/i18n/types';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const categoryId = searchParams.get('categoryId');
    const locale = parseLocaleParam(searchParams.get('locale')) ?? defaultLocale;

    const where: { is_published: boolean; category_id?: string } = {
      is_published: true,
    };

    if (categoryId) {
      where.category_id = categoryId;
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
            description: true,
            source_locale: true,
            translations: true,
          },
        },
        teacher: {
          select: {
            id: true,
            name: true,
            avatar_url: true,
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
      orderBy: {
        created_at: 'desc',
      },
    });

    return NextResponse.json(courses.map((c) => applyCourseLocale(c, locale)));
  } catch (error: unknown) {
    console.error('Get courses error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch courses';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
