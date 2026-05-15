import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup } from '@/lib/lms';
import { prisma } from '@/lib/prisma';

async function getAssignment(groupId: string, assignmentId: string, userId: string) {
  const group = await assertTeacherOwnsGroup(groupId, userId);
  if (!group) return null;

  return prisma.assignment.findFirst({
    where: { id: assignmentId, study_group_id: groupId },
    include: {
      attachments: true,
      session_log: { select: { session_number: true } },
    },
  });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { groupId: string; assignmentId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const assignment = await getAssignment(params.groupId, params.assignmentId, user.userId);
    if (!assignment) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const submissions = await prisma.submission.findMany({
      where: { assignment_id: assignment.id },
      include: {
        registration: {
          select: { id: true, student_name: true, phone: true },
        },
        files: true,
      },
      orderBy: { submitted_at: 'desc' },
    });

    return NextResponse.json({ assignment, submissions });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { groupId: string; assignmentId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getAssignment(params.groupId, params.assignmentId, user.userId);
    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = await request.json();
    const assignment = await prisma.assignment.update({
      where: { id: params.assignmentId },
      data: {
        ...(body.title !== undefined && { title: body.title.trim() }),
        ...(body.description !== undefined && { description: body.description?.trim() || null }),
        ...(body.due_at !== undefined && { due_at: body.due_at ? new Date(body.due_at) : null }),
        ...(body.max_score !== undefined && { max_score: Number(body.max_score) }),
        ...(body.is_published !== undefined && { is_published: Boolean(body.is_published) }),
      },
      include: { attachments: true, session_log: { select: { session_number: true } } },
    });

    return NextResponse.json(assignment);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { groupId: string; assignmentId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getAssignment(params.groupId, params.assignmentId, user.userId);
    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await prisma.assignment.delete({ where: { id: params.assignmentId } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
