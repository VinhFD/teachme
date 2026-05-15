import { prisma } from '@/lib/prisma';
import { normalizeSessionCount } from '@/shared/syllabus';

export async function assertTeacherOwnsGroup(groupId: string, userId: string) {
  const teacherProfile = await prisma.teacherProfile.findUnique({
    where: { user_id: userId },
  });
  if (!teacherProfile) return null;

  return prisma.studyGroup.findFirst({
    where: {
      id: groupId,
      course: { teacher_id: teacherProfile.id },
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          syllabus: true,
          session_count: true,
        },
      },
      registrations: {
        orderBy: { created_at: 'asc' },
      },
    },
  });
}

export async function getCourseSessionCount(studyGroupId: string): Promise<number> {
  const group = await prisma.studyGroup.findUnique({
    where: { id: studyGroupId },
    include: { course: { select: { session_count: true } } },
  });
  return normalizeSessionCount(group?.course?.session_count);
}

export async function syncSessionLogs(studyGroupId: string, sessionCount?: number) {
  const count = sessionCount ?? (await getCourseSessionCount(studyGroupId));

  const existing = await prisma.sessionLog.findMany({
    where: { study_group_id: studyGroupId },
    select: { session_number: true },
  });

  const have = new Set(existing.map((e) => e.session_number));
  const toCreate = [];
  for (let i = 1; i <= count; i++) {
    if (!have.has(i)) {
      toCreate.push({ study_group_id: studyGroupId, session_number: i });
    }
  }

  if (toCreate.length > 0) {
    await prisma.sessionLog.createMany({ data: toCreate });
  }

  await prisma.sessionLog.deleteMany({
    where: { study_group_id: studyGroupId, session_number: { gt: count } },
  });
}

/** @deprecated use syncSessionLogs */
export async function ensureSessionLogs(studyGroupId: string) {
  await syncSessionLogs(studyGroupId);
}
