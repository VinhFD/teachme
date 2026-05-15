import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { syncSessionLogs } from '@/lib/lms';
import { calcProgress } from '@/shared/lms';
import { normalizeSessionCount, parseSyllabus } from '@/shared/syllabus';

export async function GET(
  _request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const registration = await prisma.registration.findUnique({
      where: { access_token: params.token },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            syllabus: true,
            expected_duration: true,
            session_count: true,
            teacher: { select: { name: true } },
          },
        },
        study_group: {
          select: {
            id: true,
            name: true,
            location: true,
            schedule_slots: true,
          },
        },
        attendances: {
          include: {
            session_log: { select: { session_number: true, completed: true, session_date: true } },
          },
        },
      },
    });

    if (!registration) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    let sessions: { session_number: number; completed: boolean; session_date: string | null; status: string | null }[] = [];

    if (registration.study_group_id) {
      await syncSessionLogs(registration.study_group_id);
      const logs = await prisma.sessionLog.findMany({
        where: { study_group_id: registration.study_group_id },
        orderBy: { session_number: 'asc' },
      });

      const attendanceBySession = new Map(
        registration.attendances.map((a) => [a.session_log.session_number, a.status])
      );

      sessions = logs.map((log) => ({
        session_number: log.session_number,
        completed: log.completed,
        session_date: log.session_date?.toISOString() ?? null,
        status: attendanceBySession.get(log.session_number) ?? null,
      }));
    }

    const sessionTotal = normalizeSessionCount(registration.course.session_count);
    const syllabus = parseSyllabus(registration.course.syllabus, sessionTotal) || [];
    const completedCount = sessions.filter((s) => s.completed).length;
    const progress = calcProgress(completedCount, sessionTotal);

    return NextResponse.json({
      student_name: registration.student_name,
      course: registration.course,
      study_group: registration.study_group,
      syllabus,
      sessions,
      progress,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
