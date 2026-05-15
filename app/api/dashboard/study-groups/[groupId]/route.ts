import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup } from '@/lib/lms';
import { prisma } from '@/lib/prisma';
import { parseScheduleSlots } from '@/shared/study-group';

export async function GET(
  _request: NextRequest,
  { params }: { params: { groupId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const group = await assertTeacherOwnsGroup(params.groupId, user.userId);
    if (!group) {
      return NextResponse.json({ error: 'Study group not found' }, { status: 404 });
    }

    const [enrolled, available] = await Promise.all([
      prisma.registration.findMany({
        where: { study_group_id: params.groupId },
        orderBy: { created_at: 'asc' },
        select: {
          id: true,
          student_name: true,
          phone: true,
          student_location: true,
          created_at: true,
        },
      }),
      prisma.registration.findMany({
        where: {
          course_id: group.course.id,
          study_group_id: null,
        },
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          student_name: true,
          phone: true,
          student_location: true,
          created_at: true,
        },
      }),
    ]);

    const completedSessions = await prisma.sessionLog.count({
      where: { study_group_id: params.groupId, completed: true },
    });

    return NextResponse.json({
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        location: group.location,
        schedule_slots: group.schedule_slots,
        schedule_slots_parsed: parseScheduleSlots(group.schedule_slots),
        max_students: group.max_students,
        is_open: group.is_open,
        course: group.course,
        completed_sessions: completedSessions,
      },
      registrations: enrolled,
      available_registrations: available,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch study group';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
