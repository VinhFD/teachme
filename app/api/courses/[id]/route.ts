import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const courseId = params.id;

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
        },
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

    return NextResponse.json(course);
  } catch (error: any) {
    console.error('Get course error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch course' },
      { status: 500 }
    );
  }
}
