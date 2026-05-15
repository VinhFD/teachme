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
      return NextResponse.json({ total: 0, open: 0, totalStudents: 0 });
    }

    const groups = await prisma.studyGroup.findMany({
      where: { course: { teacher_id: teacherProfile.id } },
      select: {
        is_open: true,
        _count: { select: { registrations: true } },
      },
    });

    return NextResponse.json({
      total: groups.length,
      open: groups.filter((g) => g.is_open).length,
      totalStudents: groups.reduce((sum, g) => sum + g._count.registrations, 0),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch stats';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
