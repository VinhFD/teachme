import { NextRequest, NextResponse } from 'next/server';
import { applyCourseLocale, parseLocaleParam } from '@/lib/course-translations/apply-locale';
import { defaultLocale } from '@/lib/i18n/types';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const courseId = params.id;
    const locale = parseLocaleParam(request.nextUrl.searchParams.get('locale')) ?? defaultLocale;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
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
            bio: true,
            nationality: true,
            languages: true,
            skills: true,
          },
        },
        content_blocks: {
          where: {
            is_visible: true,
          },
          orderBy: {
            order_index: 'asc',
          },
          include: {
            translations: true,
          },
        },
        translations: true,
        registrations: {
          select: {
            id: true,
            created_at: true,
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(applyCourseLocale(course, locale));
  } catch (error: unknown) {
    console.error('Get course error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch course';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
