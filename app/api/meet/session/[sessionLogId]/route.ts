import { NextRequest, NextResponse } from 'next/server';
import { resolveMeetingParticipant } from '@/lib/meeting-access';
import { isMeetingLive } from '@/lib/meeting';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionLogId: string } }
) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const session = await prisma.sessionLog.findUnique({
      where: { id: params.sessionLogId },
      include: {
        study_group: {
          include: {
            course: { select: { title: true } },
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const participant = await resolveMeetingParticipant(params.sessionLogId, { token });
    if (!participant) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const live = isMeetingLive(session.meeting_started_at, session.meeting_ended_at);
    const canJoin =
      Boolean(session.meeting_url) &&
      (participant.role === 'teacher' || (live && !session.meeting_ended_at));

    return NextResponse.json({
      session_log_id: session.id,
      session_number: session.session_number,
      course_title: session.study_group.course.title,
      group_name: session.study_group.name,
      meeting_url: session.meeting_url,
      meeting_started_at: session.meeting_started_at?.toISOString() ?? null,
      meeting_ended_at: session.meeting_ended_at?.toISOString() ?? null,
      is_live: live,
      can_join: canJoin,
      role: participant.role,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
