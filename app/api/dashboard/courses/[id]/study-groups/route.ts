import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { syncSessionLogs } from '@/lib/lms';
import { stringifyScheduleSlots, type StudyGroupInput } from '@/shared/study-group';

async function getTeacherCourse(courseId: string, userId: string) {
  const teacherProfile = await prisma.teacherProfile.findUnique({
    where: { user_id: userId },
  });
  if (!teacherProfile) return null;

  return prisma.course.findFirst({
    where: { id: courseId, teacher_id: teacherProfile.id },
  });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const course = await getTeacherCourse(params.id, user.userId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const groups = await prisma.studyGroup.findMany({
      where: { course_id: params.id },
      include: { _count: { select: { registrations: true } } },
      orderBy: { created_at: 'asc' },
    });

    return NextResponse.json(groups);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch study groups';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const course = await getTeacherCourse(params.id, user.userId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const body = (await request.json()) as StudyGroupInput;
    if (!body.name?.trim() || !body.location?.trim()) {
      return NextResponse.json(
        { error: 'Missing required fields: name, location' },
        { status: 400 }
      );
    }

    const group = await prisma.studyGroup.create({
      data: {
        course_id: params.id,
        name: body.name.trim(),
        description: body.description?.trim() || null,
        location: body.location.trim(),
        schedule_slots: stringifyScheduleSlots(body.schedule_slots || []),
        max_students: body.max_students ?? null,
        is_open: body.is_open ?? true,
      },
    });

    await syncSessionLogs(group.id);

    return NextResponse.json(group, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create study group';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
