import { NextRequest, NextResponse } from 'next/server';
import { getRegistrationByToken, getSessionLogForGroup } from '@/lib/classroom';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: { token: string; sessionNumber: string } }
) {
  try {
    const registration = await getRegistrationByToken(params.token);
    if (!registration?.study_group_id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const sessionNumber = Number(params.sessionNumber);
    const sessionLog = await getSessionLogForGroup(registration.study_group_id, sessionNumber);
    if (!sessionLog) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const materials = await prisma.sessionMaterial.findMany({
      where: { session_log_id: sessionLog.id },
      orderBy: { created_at: 'asc' },
    });

    return NextResponse.json(materials);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
