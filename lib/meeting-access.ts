import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export type MeetingParticipant =
  | { role: 'teacher'; teacherUserId: string }
  | { role: 'student'; registrationId: string; token: string };

export async function getSessionLogWithGroup(sessionLogId: string) {
  return prisma.sessionLog.findUnique({
    where: { id: sessionLogId },
    include: {
      study_group: {
        include: {
          course: {
            include: {
              teacher: { select: { user_id: true } },
            },
          },
          registrations: true,
        },
      },
    },
  });
}

export async function resolveMeetingParticipant(
  sessionLogId: string,
  options: { token?: string | null }
): Promise<MeetingParticipant | null> {
  const session = await getSessionLogWithGroup(sessionLogId);
  if (!session) return null;

  const user = await getCurrentUser();
  if (user) {
    const teacherUserId = session.study_group.course.teacher.user_id;
    if (user.userId === teacherUserId) {
      return { role: 'teacher', teacherUserId: user.userId };
    }
    if (user.role === 'student') {
      const reg = session.study_group.registrations.find((r) => r.user_id === user.userId);
      if (reg) {
        return { role: 'student', registrationId: reg.id, token: reg.access_token || '' };
      }
    }
  }

  if (options.token) {
    const reg = await prisma.registration.findFirst({
      where: {
        access_token: options.token,
        study_group_id: session.study_group_id,
      },
    });
    if (reg) {
      return { role: 'student', registrationId: reg.id, token: options.token };
    }
  }

  return null;
}
