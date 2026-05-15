import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup } from '@/lib/lms';
import { getSessionLogForGroup } from '@/lib/classroom';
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
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const assignments = await prisma.assignment.findMany({
      where: { study_group_id: params.groupId },
      include: {
        attachments: true,
        session_log: { select: { session_number: true } },
        _count: { select: { submissions: true } },
        submissions: {
          where: { status: { in: ['submitted', 'graded'] } },
          select: { id: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const enriched = assignments.map((a) => ({
      ...a,
      submitted_count: a.submissions.length,
      submissions: undefined,
    }));

    return NextResponse.json(enriched);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load assignments';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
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
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = await request.json();
    if (!body.title?.trim()) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 });
    }

    let sessionLogId: string | null = null;
    if (body.session_number) {
      const log = await getSessionLogForGroup(params.groupId, Number(body.session_number));
      if (!log) {
        return NextResponse.json({ error: 'Session not found' }, { status: 400 });
      }
      sessionLogId = log.id;
    }

    const assignment = await prisma.assignment.create({
      data: {
        study_group_id: params.groupId,
        session_log_id: sessionLogId,
        title: body.title.trim(),
        description: body.description?.trim() || null,
        due_at: body.due_at ? new Date(body.due_at) : null,
        max_score: body.max_score != null ? Number(body.max_score) : 10,
        is_published: body.is_published ?? true,
        attachments: {
          create: (body.attachments || []).map(
            (f: { file_url: string; file_name: string; file_size?: number; mime_type?: string }) => ({
              file_url: f.file_url,
              file_name: f.file_name,
              file_size: f.file_size ?? null,
              mime_type: f.mime_type ?? null,
            })
          ),
        },
      },
      include: { attachments: true, session_log: { select: { session_number: true } } },
    });

    const registrations = await prisma.registration.findMany({
      where: { study_group_id: params.groupId },
      select: { id: true },
    });

    if (registrations.length > 0) {
      await prisma.submission.createMany({
        data: registrations.map((r) => ({
          assignment_id: assignment.id,
          registration_id: r.id,
          status: 'not_submitted',
        })),
      });
    }

    return NextResponse.json(assignment, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create assignment';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
