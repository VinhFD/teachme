import { NextRequest, NextResponse } from 'next/server';
import { getRegistrationByToken } from '@/lib/classroom';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { token: string; assignmentId: string } }
) {
  try {
    const registration = await getRegistrationByToken(params.token);
    if (!registration?.study_group_id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const assignment = await prisma.assignment.findFirst({
      where: {
        id: params.assignmentId,
        study_group_id: registration.study_group_id,
        is_published: true,
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    }

    const body = await request.json();
    const files = body.files as {
      file_url: string;
      file_name: string;
      file_size?: number;
      mime_type?: string;
    }[];

    if (!Array.isArray(files) || files.length === 0) {
      return NextResponse.json({ error: 'Cần ít nhất một file nộp bài' }, { status: 400 });
    }

    let submission = await prisma.submission.findUnique({
      where: {
        assignment_id_registration_id: {
          assignment_id: assignment.id,
          registration_id: registration.id,
        },
      },
    });

    if (!submission) {
      submission = await prisma.submission.create({
        data: {
          assignment_id: assignment.id,
          registration_id: registration.id,
          status: 'not_submitted',
        },
      });
    }

    if (submission.status === 'graded') {
      return NextResponse.json({ error: 'Bài đã chấm, không thể nộp lại' }, { status: 400 });
    }

    await prisma.submissionFile.deleteMany({ where: { submission_id: submission.id } });

    const updated = await prisma.submission.update({
      where: { id: submission.id },
      data: {
        note: body.note?.trim() || null,
        submitted_at: new Date(),
        status: 'submitted',
        score: null,
        feedback: null,
        graded_at: null,
        files: {
          create: files.map((f) => ({
            file_url: f.file_url,
            file_name: f.file_name,
            file_size: f.file_size ?? null,
            mime_type: f.mime_type ?? null,
          })),
        },
      },
      include: { files: true },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to submit';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
