'use client';

import { useMemo } from 'react';
import { useLocale } from '@/contexts/locale-context';
import { ATTENDANCE_STATUS_VALUES, type AttendanceStatus } from '@/shared/lms';
import {
  SUBMISSION_STATUS_VALUES,
  getSubmissionStatusLabel,
  type SubmissionStatus,
} from '@/shared/assignments';

export function useAttendanceStatusOptions() {
  const { messages } = useLocale();
  return useMemo(
    () =>
      ATTENDANCE_STATUS_VALUES.map((value) => ({
        value,
        label: messages.lms.attendance[value as AttendanceStatus],
      })),
    [messages]
  );
}

export function useSubmissionStatusLabel() {
  const { messages } = useLocale();
  return (status: string) =>
    getSubmissionStatusLabel(status, messages.assignments.status as Record<SubmissionStatus, string>);
}

export function useSubmissionStatusOptions() {
  const { messages } = useLocale();
  return useMemo(
    () =>
      SUBMISSION_STATUS_VALUES.map((value) => ({
        value,
        label: messages.assignments.status[value as SubmissionStatus],
      })),
    [messages]
  );
}
