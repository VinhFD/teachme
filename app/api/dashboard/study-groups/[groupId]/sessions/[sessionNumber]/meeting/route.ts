import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup, syncSessionLogs } from '@/lib/lms';
import { prisma } from '@/lib/prisma';
import {
  buildJitsiMeetingUrl,
  buildJitsiRoomId,
  detectMeetingProvider,
  isValidMeetingUrl,
} from '@/lib/meeting';
import {
  finalizeMeetingAttendance,
  recordTeacherMeetingLeave,
} from '@/lib/meeting-attendance';
import { computeDurationSeconds } from '@/lib/meeting';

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
      include: {
        study_group: {
          include: {
            course: {
              include: { teacher: { select: { name: true } } },
            },
          },
        },
        attendances: {
          include: {
            registration: {
              select: { id: true, student_name: true, phone: true, access_token: true },
            },
          },
        },
      },
    });

    if (!sessionLog) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const studentJoinLinks = group.registrations.map((r) => ({
      registration_id: r.id,
      student_name: r.student_name,
      join_url: r.access_token
        ? `${baseUrl}/join-class/${sessionLog.id}?token=${encodeURIComponent(r.access_token)}`
        : null,
    }));

    return NextResponse.json({
      session_log_id: sessionLog.id,
      session_number: sessionLog.session_number,
      meeting_url: sessionLog.meeting_url,
      meeting_provider: sessionLog.meeting_provider,
      meeting_room_id: sessionLog.meeting_room_id,
      meeting_started_at: sessionLog.meeting_started_at?.toISOString() ?? null,
      meeting_ended_at: sessionLog.meeting_ended_at?.toISOString() ?? null,
      meeting_min_present_minutes: sessionLog.meeting_min_present_minutes,
      teacher_joined_at: sessionLog.teacher_joined_at?.toISOString() ?? null,
      teacher_left_at: sessionLog.teacher_left_at?.toISOString() ?? null,
      teacher_duration_seconds: sessionLog.teacher_joined_at
        ? computeDurationSeconds(
            sessionLog.teacher_joined_at,
            sessionLog.teacher_left_at ||
              sessionLog.meeting_ended_at ||
              new Date()
          )
        : null,
      teacher_name: sessionLog.study_group.course.teacher.name || 'Giáo viên',
      teacher_join_url: `${baseUrl}/join-class/${sessionLog.id}`,
      student_join_links: studentJoinLinks,
      attendances: sessionLog.attendances.map((a) => ({
        registration_id: a.registration_id,
        student_name: a.registration.student_name,
        status: a.status,
        joined_at: a.joined_at?.toISOString() ?? null,
        left_at: a.left_at?.toISOString() ?? null,
        duration_seconds: a.duration_seconds,
        auto_tracked: a.auto_tracked,
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load meeting';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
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
    const action = body.action as string;

    if (action === 'set_url') {
      const url = String(body.meeting_url || '').trim();
      if (!url || !isValidMeetingUrl(url)) {
        return NextResponse.json({ error: 'Invalid meeting URL' }, { status: 400 });
      }
      const updated = await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: {
          meeting_url: url,
          meeting_provider: detectMeetingProvider(url),
          meeting_room_id: null,
          meeting_ended_at: null,
        },
      });
      return NextResponse.json(updated);
    }

    if (action === 'generate_jitsi') {
      const roomId = buildJitsiRoomId(params.groupId, sessionNumber);
      const url = buildJitsiMeetingUrl(roomId);
      const updated = await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: {
          meeting_url: url,
          meeting_provider: 'jitsi',
          meeting_room_id: roomId,
          meeting_ended_at: null,
        },
      });
      return NextResponse.json(updated);
    }

    if (action === 'start') {
      if (!sessionLog.meeting_url) {
        return NextResponse.json({ error: 'Set a meeting link first' }, { status: 400 });
      }
      const updated = await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: {
          meeting_started_at: new Date(),
          meeting_ended_at: null,
          teacher_joined_at: null,
          teacher_left_at: null,
          session_date: sessionLog.session_date || new Date(),
        },
      });
      return NextResponse.json(updated);
    }

    if (action === 'end') {
      await recordTeacherMeetingLeave(sessionLog.id);
      const updated = await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: { meeting_ended_at: new Date() },
      });
      await finalizeMeetingAttendance(sessionLog.id);
      return NextResponse.json(updated);
    }

    if (action === 'clear') {
      const updated = await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: {
          meeting_url: null,
          meeting_provider: null,
          meeting_room_id: null,
          meeting_started_at: null,
          meeting_ended_at: null,
          teacher_joined_at: null,
          teacher_left_at: null,
        },
      });
      return NextResponse.json(updated);
    }

    if (body.meeting_min_present_minutes !== undefined) {
      const minutes = Number(body.meeting_min_present_minutes);
      if (minutes < 1 || minutes > 120) {
        return NextResponse.json({ error: 'Invalid minutes threshold' }, { status: 400 });
      }
      const updated = await prisma.sessionLog.update({
        where: { id: sessionLog.id },
        data: { meeting_min_present_minutes: minutes },
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update meeting';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
