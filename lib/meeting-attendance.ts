import { prisma } from '@/lib/prisma';
import {
  attendanceStatusFromJoin,
  computeDurationSeconds,
} from '@/lib/meeting';

export async function recordTeacherMeetingJoin(sessionLogId: string) {
  const session = await prisma.sessionLog.findUnique({
    where: { id: sessionLogId },
  });
  if (!session?.meeting_url) {
    throw new Error('No meeting configured');
  }
  if (session.teacher_joined_at) {
    return session;
  }
  const now = new Date();
  return prisma.sessionLog.update({
    where: { id: sessionLogId },
    data: { teacher_joined_at: now, teacher_left_at: null },
  });
}

export async function recordTeacherMeetingLeave(sessionLogId: string) {
  const session = await prisma.sessionLog.findUnique({
    where: { id: sessionLogId },
  });
  if (!session?.teacher_joined_at) {
    return session;
  }
  const leftAt = new Date();
  return prisma.sessionLog.update({
    where: { id: sessionLogId },
    data: { teacher_left_at: session.teacher_left_at || leftAt },
  });
}

export async function recordMeetingJoin(
  sessionLogId: string,
  registrationId: string
) {
  const session = await prisma.sessionLog.findUnique({
    where: { id: sessionLogId },
  });
  if (!session?.meeting_url) {
    throw new Error('No meeting configured');
  }

  const now = new Date();
  const existing = await prisma.attendance.findUnique({
    where: {
      session_log_id_registration_id: {
        session_log_id: sessionLogId,
        registration_id: registrationId,
      },
    },
  });

  if (existing?.joined_at) {
    return existing;
  }

  return prisma.attendance.upsert({
    where: {
      session_log_id_registration_id: {
        session_log_id: sessionLogId,
        registration_id: registrationId,
      },
    },
    create: {
      session_log_id: sessionLogId,
      registration_id: registrationId,
      status: 'present',
      joined_at: now,
      auto_tracked: true,
    },
    update: {
      joined_at: now,
      auto_tracked: true,
    },
  });
}

export async function recordMeetingLeave(
  sessionLogId: string,
  registrationId: string
) {
  const att = await prisma.attendance.findUnique({
    where: {
      session_log_id_registration_id: {
        session_log_id: sessionLogId,
        registration_id: registrationId,
      },
    },
  });

  if (!att?.joined_at) return att;

  const session = await prisma.sessionLog.findUnique({
    where: { id: sessionLogId },
  });
  if (!session) return att;

  const leftAt = new Date();
  const durationSeconds = computeDurationSeconds(att.joined_at, leftAt);
  const status = attendanceStatusFromJoin({
    joinedAt: att.joined_at,
    leftAt,
    durationSeconds,
    meetingStartedAt: session.meeting_started_at,
    minPresentMinutes: session.meeting_min_present_minutes,
  });

  return prisma.attendance.update({
    where: { id: att.id },
    data: {
      left_at: leftAt,
      duration_seconds: durationSeconds,
      status,
      auto_tracked: true,
    },
  });
}

export async function finalizeMeetingAttendance(sessionLogId: string) {
  const session = await prisma.sessionLog.findUnique({
    where: { id: sessionLogId },
    include: {
      study_group: { include: { registrations: true } },
      attendances: true,
    },
  });
  if (!session) return;

  const endAt = session.meeting_ended_at || new Date();

  for (const reg of session.study_group.registrations) {
    const att = session.attendances.find((a) => a.registration_id === reg.id);
    if (!att?.joined_at) {
      if (!att) {
        await prisma.attendance.create({
          data: {
            session_log_id: sessionLogId,
            registration_id: reg.id,
            status: 'absent',
            auto_tracked: true,
          },
        });
      } else if (att.auto_tracked) {
        await prisma.attendance.update({
          where: { id: att.id },
          data: { status: 'absent', auto_tracked: true },
        });
      }
      continue;
    }

    const leftAt = att.left_at || endAt;
    const durationSeconds =
      att.duration_seconds ??
      computeDurationSeconds(att.joined_at, leftAt);

    const status = attendanceStatusFromJoin({
      joinedAt: att.joined_at,
      leftAt,
      durationSeconds,
      meetingStartedAt: session.meeting_started_at,
      minPresentMinutes: session.meeting_min_present_minutes,
    });

    await prisma.attendance.update({
      where: { id: att.id },
      data: {
        left_at: att.left_at || endAt,
        duration_seconds: durationSeconds,
        status: att.auto_tracked ? status : att.status,
        auto_tracked: true,
      },
    });
  }
}
