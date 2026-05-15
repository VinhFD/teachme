export type SubmissionStatus = 'not_submitted' | 'submitted' | 'graded' | 'returned';

export const SUBMISSION_STATUS_VALUES: readonly SubmissionStatus[] = [
  'not_submitted',
  'submitted',
  'graded',
  'returned',
] as const;

export function getSubmissionStatusLabel(
  status: string,
  labels: Record<SubmissionStatus, string>
): string {
  return (SUBMISSION_STATUS_VALUES as readonly string[]).includes(status)
    ? labels[status as SubmissionStatus]
    : status;
}

export function isSubmissionLate(
  dueAt: string | Date | null | undefined,
  submittedAt: string | Date | null | undefined
): boolean {
  if (!dueAt || !submittedAt) return false;
  return new Date(submittedAt) > new Date(dueAt);
}
