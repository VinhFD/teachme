import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup, syncSessionLogs } from '@/lib/lms';
import { prisma } from '@/lib/prisma';
import type { AttendanceStatus } from '@/shared/lms';

const VALID: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];

export async function PUT(
  request: NextRequest,
  { params }: { params: { groupId: string; sessionNumber: string } }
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

    const sessionNumber = Number(params.sessionNumber);
    if (!sessionNumber || sessionNumber < 1) {
      return NextResponse.json({ error: 'Invalid session number' }, { status: 400 });
    }

    await syncSessionLogs(params.groupId);

    const sessionLog = await prisma.sessionLog.findUnique({
      where: {
        study_group_id_session_number: {
          study_group_id: params.groupId,
          session_number: sessionNumber,
        },
      },
    });

    if (!sessionLog) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const body = await request.json();
    const records = body.records as { registration_id: string; status: string; note?: string }[];

    if (!Array.isArray(records)) {
      return NextResponse.json({ error: 'records array required' }, { status: 400 });
    }

    const registrationIds = new Set(group.registrations.map((r) => r.id));

    for (const record of records) {
      if (!registrationIds.has(record.registration_id)) continue;
      if (!VALID.includes(record.status as AttendanceStatus)) continue;

      await prisma.attendance.upsert({
        where: {
          session_log_id_registration_id: {
            session_log_id: sessionLog.id,
            registration_id: record.registration_id,
          },
        },
        create: {
          session_log_id: sessionLog.id,
          registration_id: record.registration_id,
          status: record.status,
          note: record.note || null,
        },
        update: {
          status: record.status,
          note: record.note || null,
        },
      });
    }

    if (body.mark_completed) {
      await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: { completed: true, session_date: sessionLog.session_date || new Date() },
      });
    }

    const attendances = await prisma.attendance.findMany({
      where: { session_log_id: sessionLog.id },
    });

    return NextResponse.json({ session_log_id: sessionLog.id, attendances });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save attendance';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { groupId: string; sessionNumber: string } }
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

    const sessionNumber = Number(params.sessionNumber);
    await syncSessionLogs(params.groupId);

    const sessionLog = await prisma.sessionLog.findUnique({
      where: {
        study_group_id_session_number: {
          study_group_id: params.groupId,
          session_number: sessionNumber,
        },
      },
      include: { attendances: true },
    });

    return NextResponse.json({
      registrations: group.registrations,
      session: sessionLog,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load attendance';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
