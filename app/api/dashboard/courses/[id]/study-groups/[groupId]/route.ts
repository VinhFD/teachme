import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { stringifyScheduleSlots, type StudyGroupInput } from '@/shared/study-group';

async function getTeacherGroup(courseId: string, groupId: string, userId: string) {
  const teacherProfile = await prisma.teacherProfile.findUnique({
    where: { user_id: userId },
  });
  if (!teacherProfile) return null;

  return prisma.studyGroup.findFirst({
    where: {
      id: groupId,
      course_id: courseId,
      course: { teacher_id: teacherProfile.id },
    },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; groupId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getTeacherGroup(params.id, params.groupId, user.userId);
    if (!existing) {
      return NextResponse.json({ error: 'Study group not found' }, { status: 404 });
    }

    const body = (await request.json()) as Partial<StudyGroupInput>;
    const group = await prisma.studyGroup.update({
      where: { id: params.groupId },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.description !== undefined && { description: body.description?.trim() || null }),
        ...(body.location !== undefined && { location: body.location.trim() }),
        ...(body.schedule_slots !== undefined && {
          schedule_slots: stringifyScheduleSlots(body.schedule_slots),
        }),
        ...(body.max_students !== undefined && { max_students: body.max_students }),
        ...(body.is_open !== undefined && { is_open: body.is_open }),
      },
    });

    return NextResponse.json(group);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update study group';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string; groupId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getTeacherGroup(params.id, params.groupId, user.userId);
    if (!existing) {
      return NextResponse.json({ error: 'Study group not found' }, { status: 404 });
    }

    await prisma.studyGroup.delete({ where: { id: params.groupId } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete study group';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
