import { NextRequest, NextResponse } from 'next/server';
import { getRegistrationByToken } from '@/lib/classroom';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const registration = await getRegistrationByToken(params.token);
    if (!registration?.study_group_id) {
      return NextResponse.json([]);
    }

    const assignments = await prisma.assignment.findMany({
      where: {
        study_group_id: registration.study_group_id,
        is_published: true,
      },
      include: {
        attachments: true,
        session_log: { select: { session_number: true } },
        submissions: {
          where: { registration_id: registration.id },
          include: { files: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const result = assignments.map((a) => {
      const sub = a.submissions[0] ?? null;
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        due_at: a.due_at,
        max_score: a.max_score,
        session_number: a.session_log?.session_number ?? null,
        attachments: a.attachments,
        submission: sub
          ? {
              id: sub.id,
              status: sub.status,
              note: sub.note,
              submitted_at: sub.submitted_at,
              score: sub.score,
              feedback: sub.feedback,
              graded_at: sub.graded_at,
              files: sub.files,
            }
          : null,
      };
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
