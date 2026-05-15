import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: user.userId },
    });

    if (!teacherProfile) {
      return NextResponse.json([]);
    }

    const groups = await prisma.studyGroup.findMany({
      where: { course: { teacher_id: teacherProfile.id } },
      include: {
        course: {
          select: { id: true, title: true, session_count: true },
        },
        _count: { select: { registrations: true } },
        session_logs: {
          where: { completed: true },
          select: { id: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const result = groups.map(({ session_logs, ...group }) => ({
      ...group,
      completed_sessions: session_logs.length,
    }));

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch study groups';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
