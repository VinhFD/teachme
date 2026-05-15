import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup } from '@/lib/lms';
import { prisma } from '@/lib/prisma';
import type { SubmissionStatus } from '@/shared/assignments';

const VALID_STATUS: SubmissionStatus[] = ['not_submitted', 'submitted', 'graded', 'returned'];

export async function PATCH(
  request: NextRequest,
  {
    params,
  }: { params: { groupId: string; assignmentId: string; submissionId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const group = await assertTeacherOwnsGroup(params.groupId, user.userId);
    if (!group) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const submission = await prisma.submission.findFirst({
      where: {
        id: params.submissionId,
        assignment_id: params.assignmentId,
        assignment: { study_group_id: params.groupId },
      },
      include: { assignment: true },
    });

    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    const body = await request.json();
    const maxScore = submission.assignment.max_score;

    if (body.score !== undefined && body.score !== null) {
      const score = Number(body.score);
      if (Number.isNaN(score) || score < 0 || score > maxScore) {
        return NextResponse.json(
          { error: `Điểm phải từ 0 đến ${maxScore}` },
          { status: 400 }
        );
      }
    }

    const status: SubmissionStatus =
      body.status && VALID_STATUS.includes(body.status)
        ? body.status
        : body.score !== undefined
          ? 'graded'
          : (submission.status as SubmissionStatus);

    const updated = await prisma.submission.update({
      where: { id: params.submissionId },
      data: {
        ...(body.score !== undefined && { score: body.score === null ? null : Number(body.score) }),
        ...(body.feedback !== undefined && { feedback: body.feedback?.trim() || null }),
        status,
        graded_at: status === 'graded' || status === 'returned' ? new Date() : submission.graded_at,
      },
      include: {
        registration: { select: { student_name: true, phone: true } },
        files: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to grade';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
