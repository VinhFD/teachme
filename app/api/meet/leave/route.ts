import { NextRequest, NextResponse } from 'next/server';
import { resolveMeetingParticipant } from '@/lib/meeting-access';
import { recordMeetingLeave, recordTeacherMeetingLeave } from '@/lib/meeting-attendance';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const sessionLogId = String(body.session_log_id || '');
    const token = body.token ? String(body.token) : null;

    if (!sessionLogId) {
      return NextResponse.json({ error: 'session_log_id required' }, { status: 400 });
    }

    const participant = await resolveMeetingParticipant(sessionLogId, { token });
    if (!participant) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (participant.role === 'teacher') {
      const session = await recordTeacherMeetingLeave(sessionLogId);
      return NextResponse.json({ ok: true, teacher: session });
    }

    const att = await recordMeetingLeave(sessionLogId, participant.registrationId);
    return NextResponse.json({ ok: true, attendance: att });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Leave failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
