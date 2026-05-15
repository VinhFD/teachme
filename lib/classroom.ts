import { prisma } from '@/lib/prisma';
import { syncSessionLogs } from '@/lib/lms';

export async function getSessionLogForGroup(
  groupId: string,
  sessionNumber: number
) {
  await syncSessionLogs(groupId);
  return prisma.sessionLog.findUnique({
    where: {
      study_group_id_session_number: {
        study_group_id: groupId,
        session_number: sessionNumber,
      },
    },
  });
}

export async function getRegistrationByToken(token: string) {
  return prisma.registration.findUnique({
    where: { access_token: token },
    include: {
      study_group: { select: { id: true } },
    },
  });
}

export async function getStudentRegistrationForGroup(
  userId: string,
  studyGroupId: string
) {
  return prisma.registration.findFirst({
    where: {
      user_id: userId,
      study_group_id: studyGroupId,
    },
  });
}
