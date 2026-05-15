import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const registrations = await prisma.registration.findMany({
      where: { user_id: user.userId, study_group_id: { not: null } },
      select: { id: true, study_group_id: true, access_token: true },
    });

    const groupIds = registrations
      .map((r) => r.study_group_id)
      .filter((id): id is string => id != null);

    if (groupIds.length === 0) {
      return NextResponse.json([]);
    }

    const regByGroup = new Map(
      registrations.map((r) => [r.study_group_id!, r])
    );

    const assignments = await prisma.assignment.findMany({
      where: {
        study_group_id: { in: groupIds },
        is_published: true,
      },
      include: {
        attachments: true,
        study_group: {
          select: {
            name: true,
            course: { select: { title: true } },
          },
        },
        session_log: { select: { session_number: true } },
        submissions: true,
      },
      orderBy: { due_at: 'asc' },
    });

    const result = assignments.map((a) => {
      const reg = regByGroup.get(a.study_group_id);
      const sub = a.submissions.find((s) => s.registration_id === reg?.id) ?? null;
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        due_at: a.due_at,
        max_score: a.max_score,
        session_number: a.session_log?.session_number ?? null,
        course_title: a.study_group.course.title,
        group_name: a.study_group.name,
        learn_url: reg?.access_token ? `/learn/${reg.access_token}` : null,
        attachments: a.attachments,
        submission: sub
          ? {
              id: sub.id,
              status: sub.status,
              submitted_at: sub.submitted_at,
              score: sub.score,
              feedback: sub.feedback,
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
