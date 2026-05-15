import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: params.id, is_published: true },
      select: { id: true },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const groups = await prisma.studyGroup.findMany({
      where: { course_id: params.id, is_open: true },
      include: { _count: { select: { registrations: true } } },
      orderBy: { created_at: 'asc' },
    });

    return NextResponse.json(groups);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch study groups';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
