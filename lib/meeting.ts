import type { AttendanceStatus } from '@/shared/lms';

export type MeetingProvider = 'jitsi' | 'google_meet' | 'custom';

const JITSI_BASE = process.env.NEXT_PUBLIC_JITSI_BASE_URL || 'https://meet.jit.si';

export function buildJitsiRoomId(groupId: string, sessionNumber: number): string {
  const slug = `${groupId.slice(0, 8)}-buoi-${sessionNumber}`;
  return `TeachMe-${slug}`.replace(/[^a-zA-Z0-9-_]/g, '');
}

export function buildJitsiMeetingUrl(roomId: string): string {
  return `${JITSI_BASE}/${roomId}`;
}

export function isValidMeetingUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectMeetingProvider(url: string): MeetingProvider {
  const lower = url.toLowerCase();
  if (lower.includes('meet.google.com') || lower.includes('google.com/meet')) {
    return 'google_meet';
  }
  if (lower.includes('jit.si') || lower.includes('jitsi')) {
    return 'jitsi';
  }
  return 'custom';
}

export function isMeetingLive(
  startedAt: Date | null | undefined,
  endedAt: Date | null | undefined
): boolean {
  return Boolean(startedAt && !endedAt);
}

export function computeDurationSeconds(joinedAt: Date, leftAt: Date): number {
  return Math.max(0, Math.floor((leftAt.getTime() - joinedAt.getTime()) / 1000));
}

/** Quy tắc điểm danh từ thời gian tham gia buổi học online */
export function attendanceStatusFromJoin(params: {
  joinedAt: Date | null;
  leftAt: Date | null;
  durationSeconds: number;
  meetingStartedAt: Date | null;
  minPresentMinutes: number;
}): AttendanceStatus {
  const { joinedAt, durationSeconds, meetingStartedAt, minPresentMinutes } = params;
  if (!joinedAt) return 'absent';

  const minSeconds = minPresentMinutes * 60;
  if (durationSeconds < minSeconds) {
    return 'late';
  }

  if (meetingStartedAt) {
    const lateThresholdMs = 15 * 60 * 1000;
    if (joinedAt.getTime() - meetingStartedAt.getTime() > lateThresholdMs) {
      return 'late';
    }
  }

  return 'present';
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || seconds <= 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s > 0 ? `${m} phút ${s}s` : `${m} phút`;
}
