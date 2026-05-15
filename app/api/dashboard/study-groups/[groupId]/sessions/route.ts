import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup, syncSessionLogs } from '@/lib/lms';
import { prisma } from '@/lib/prisma';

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

    await syncSessionLogs(params.groupId);

    const sessions = await prisma.sessionLog.findMany({
      where: { study_group_id: params.groupId },
      include: {
        _count: { select: { attendances: true } },
        attendances: {
          select: { status: true },
        },
      },
      orderBy: { session_number: 'asc' },
    });

    const enriched = sessions.map((s) => ({
      ...s,
      present_count: s.attendances.filter((a) => a.status === 'present' || a.status === 'late').length,
    }));

    return NextResponse.json({
      group: {
        id: group.id,
        name: group.name,
        location: group.location,
        course: group.course,
      },
      registrations: group.registrations,
      sessions: enriched,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load sessions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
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

    const body = await request.json();
    const { session_number, session_date, summary, completed } = body;

    if (!session_number || session_number < 1) {
      return NextResponse.json({ error: 'session_number is required' }, { status: 400 });
    }

    await syncSessionLogs(params.groupId);

    const session = await prisma.sessionLog.update({
      where: {
        study_group_id_session_number: {
          study_group_id: params.groupId,
          session_number: Number(session_number),
        },
      },
      data: {
        ...(session_date !== undefined && {
          session_date: session_date ? new Date(session_date) : null,
        }),
        ...(summary !== undefined && { summary: summary || null }),
        ...(completed !== undefined && { completed: Boolean(completed) }),
      },
    });

    return NextResponse.json(session);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update session';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
