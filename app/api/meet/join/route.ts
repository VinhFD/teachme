import { NextRequest, NextResponse } from 'next/server';
import { resolveMeetingParticipant } from '@/lib/meeting-access';
import { recordMeetingJoin, recordTeacherMeetingJoin } from '@/lib/meeting-attendance';
import { isMeetingLive } from '@/lib/meeting';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const sessionLogId = String(body.session_log_id || '');
    const token = body.token ? String(body.token) : null;

    if (!sessionLogId) {
      return NextResponse.json({ error: 'session_log_id required' }, { status: 400 });
    }

    const session = await prisma.sessionLog.findUnique({
      where: { id: sessionLogId },
    });

    if (!session?.meeting_url) {
      return NextResponse.json({ error: 'Meeting not configured' }, { status: 404 });
    }

    const participant = await resolveMeetingParticipant(sessionLogId, { token });
    if (!participant) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (
      !isMeetingLive(session.meeting_started_at, session.meeting_ended_at) &&
      participant.role === 'student'
    ) {
      return NextResponse.json({ error: 'Class has not started yet' }, { status: 403 });
    }

    if (participant.role === 'student') {
      await recordMeetingJoin(sessionLogId, participant.registrationId);
    } else if (participant.role === 'teacher') {
      await recordTeacherMeetingJoin(sessionLogId);
    }

    return NextResponse.json({
      meeting_url: session.meeting_url,
      role: participant.role,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Join failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
