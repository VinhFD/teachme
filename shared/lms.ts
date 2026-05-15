import { DEFAULT_SESSION_COUNT } from '@/shared/syllabus';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export const ATTENDANCE_STATUS_VALUES: readonly AttendanceStatus[] = [
  'present',
  'absent',
  'late',
  'excused',
] as const;

export function getAttendanceStatusLabel(
  status: string,
  labels: Record<AttendanceStatus, string>
): string {
  return (ATTENDANCE_STATUS_VALUES as readonly string[]).includes(status)
    ? labels[status as AttendanceStatus]
    : status;
}

export const SESSION_COUNT = DEFAULT_SESSION_COUNT;

export function calcProgress(completedSessions: number, total = SESSION_COUNT) {
  const pct = total > 0 ? Math.round((completedSessions / total) * 100) : 0;
  return { completed: completedSessions, total, percent: pct };
}
