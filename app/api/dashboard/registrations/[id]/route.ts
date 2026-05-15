import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function getTeacherRegistration(registrationId: string, userId: string) {
  const teacherProfile = await prisma.teacherProfile.findUnique({
    where: { user_id: userId },
  });
  if (!teacherProfile) return null;

  return prisma.registration.findFirst({
    where: {
      id: registrationId,
      course: { teacher_id: teacherProfile.id },
    },
    include: {
      course: { select: { id: true } },
    },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const registration = await getTeacherRegistration(params.id, user.userId);
    if (!registration) {
      return NextResponse.json({ error: 'Registration not found' }, { status: 404 });
    }

    const body = await request.json();
    const studyGroupId =
      body.study_group_id === null || body.study_group_id === ''
        ? null
        : (body.study_group_id as string);

    if (studyGroupId) {
      const group = await prisma.studyGroup.findFirst({
        where: {
          id: studyGroupId,
          course_id: registration.course.id,
        },
      });
      if (!group) {
        return NextResponse.json(
          { error: 'Lớp học không thuộc khóa học này' },
          { status: 400 }
        );
      }

      if (group.max_students != null) {
        const currentCount = await prisma.registration.count({
          where: { study_group_id: studyGroupId },
        });
        const alreadyInGroup = registration.study_group_id === studyGroupId;
        if (!alreadyInGroup && currentCount >= group.max_students) {
          return NextResponse.json(
            { error: 'Lớp học đã đủ sĩ số' },
            { status: 400 }
          );
        }
      }
    }

    const updated = await prisma.registration.update({
      where: { id: params.id },
      data: { study_group_id: studyGroupId },
      include: {
        study_group: {
          select: { id: true, name: true, location: true },
        },
      },
    });

    if (studyGroupId) {
      const assignments = await prisma.assignment.findMany({
        where: { study_group_id: studyGroupId },
        select: { id: true },
      });
      for (const a of assignments) {
        await prisma.submission.upsert({
          where: {
            assignment_id_registration_id: {
              assignment_id: a.id,
              registration_id: params.id,
            },
          },
          create: {
            assignment_id: a.id,
            registration_id: params.id,
            status: 'not_submitted',
          },
          update: {},
        });
      }
    }

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update registration';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
