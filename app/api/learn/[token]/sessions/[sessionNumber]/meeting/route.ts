import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { syncSessionLogs } from '@/lib/lms';
import { isMeetingLive } from '@/lib/meeting';

export async function GET(
  _request: NextRequest,
  { params }: { params: { token: string; sessionNumber: string } }
) {
  try {
    const registration = await prisma.registration.findUnique({
      where: { access_token: params.token },
    });

    if (!registration?.study_group_id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await syncSessionLogs(registration.study_group_id);

    const sessionNumber = Number(params.sessionNumber);
    const sessionLog = await prisma.sessionLog.findUnique({
      where: {
        study_group_id_session_number: {
          study_group_id: registration.study_group_id,
          session_number: sessionNumber,
        },
      },
    });

    if (!sessionLog) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const live = isMeetingLive(sessionLog.meeting_started_at, sessionLog.meeting_ended_at);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const att = await prisma.attendance.findUnique({
      where: {
        session_log_id_registration_id: {
          session_log_id: sessionLog.id,
          registration_id: registration.id,
        },
      },
    });

    return NextResponse.json({
      session_log_id: sessionLog.id,
      session_number: sessionLog.session_number,
      meeting_url: sessionLog.meeting_url,
      is_live: live,
      can_join: Boolean(sessionLog.meeting_url && live),
      join_url: `${baseUrl}/join-class/${sessionLog.id}?token=${encodeURIComponent(params.token)}`,
      attendance: att
        ? {
            status: att.status,
            joined_at: att.joined_at?.toISOString() ?? null,
            left_at: att.left_at?.toISOString() ?? null,
            duration_seconds: att.duration_seconds,
          }
        : null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load meeting';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
