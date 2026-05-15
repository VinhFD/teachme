import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireStudent } from '@/lib/student';
import { calcProgress } from '@/shared/lms';
import { normalizeSessionCount } from '@/shared/syllabus';

export async function GET() {
  try {
    const ctx = await requireStudent();
    if (!ctx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const registrations = await prisma.registration.findMany({
      where: { user_id: ctx.user.userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            expected_duration: true,
            session_count: true,
            cover_image_url: true,
            teacher: { select: { name: true } },
            category: { select: { name: true, icon: true } },
          },
        },
        study_group: {
          select: { id: true, name: true, location: true },
        },
        attendances: {
          include: {
            session_log: { select: { session_number: true, completed: true } },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const enriched = registrations.map((reg) => {
      const total = normalizeSessionCount(reg.course.session_count);
      const completed = reg.attendances.filter((a) => a.session_log.completed).length;
      const progress = calcProgress(completed, total);
      return {
        ...reg,
        learn_url: reg.access_token ? `/learn/${reg.access_token}` : null,
        progress,
      };
    });

    return NextResponse.json(enriched);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
