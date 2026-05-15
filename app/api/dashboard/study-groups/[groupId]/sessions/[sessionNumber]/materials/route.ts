import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup } from '@/lib/lms';
import { getSessionLogForGroup } from '@/lib/classroom';
import { prisma } from '@/lib/prisma';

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
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const sessionNumber = Number(params.sessionNumber);
    const sessionLog = await getSessionLogForGroup(params.groupId, sessionNumber);
    if (!sessionLog) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const materials = await prisma.sessionMaterial.findMany({
      where: { session_log_id: sessionLog.id },
      orderBy: { created_at: 'asc' },
    });

    return NextResponse.json(materials);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load materials';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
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
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const sessionNumber = Number(params.sessionNumber);
    const sessionLog = await getSessionLogForGroup(params.groupId, sessionNumber);
    if (!sessionLog) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const body = await request.json();
    if (!body.title?.trim() || !body.file_url?.trim() || !body.file_name?.trim()) {
      return NextResponse.json(
        { error: 'title, file_url, file_name are required' },
        { status: 400 }
      );
    }

    const material = await prisma.sessionMaterial.create({
      data: {
        session_log_id: sessionLog.id,
        title: body.title.trim(),
        description: body.description?.trim() || null,
        file_url: body.file_url.trim(),
        file_name: body.file_name.trim(),
        file_size: body.file_size ?? null,
        mime_type: body.mime_type ?? null,
      },
    });

    return NextResponse.json(material, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create material';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
