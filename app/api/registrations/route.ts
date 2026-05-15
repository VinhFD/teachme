import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { course_id, study_group_id, student_name, phone, student_location, note, available_time_slots } = body;
    const currentUser = await getCurrentUser();
    const studentUserId =
      currentUser?.role === 'student' ? currentUser.userId : null;

    // Validation
    if (!course_id || !student_name || !phone || !student_location) {
      return NextResponse.json(
        { error: 'Missing required fields: course_id, student_name, phone, student_location' },
        { status: 400 }
      );
    }

    // Validate phone (basic validation)
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    // Check if course exists
    const course = await prisma.course.findUnique({
      where: { id: course_id },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    let resolvedGroupId: string | null = null;
    if (study_group_id) {
      const group = await prisma.studyGroup.findFirst({
        where: {
          id: study_group_id,
          course_id,
          is_open: true,
        },
        include: { _count: { select: { registrations: true } } },
      });

      if (!group) {
        return NextResponse.json({ error: 'Study group not found or closed' }, { status: 400 });
      }

      if (group.max_students != null && group._count.registrations >= group.max_students) {
        return NextResponse.json({ error: 'Study group is full' }, { status: 400 });
      }

      resolvedGroupId = group.id;
    }

    const cleanPhone = phone.replace(/\s+/g, '');

    if (studentUserId) {
      const existing = await prisma.registration.findFirst({
        where: { user_id: studentUserId, course_id },
      });
      if (existing) {
        return NextResponse.json(
          { error: 'Bạn đã đăng ký khóa học này rồi' },
          { status: 400 }
        );
      }
    }

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        course_id,
        user_id: studentUserId,
        study_group_id: resolvedGroupId,
        student_name,
        phone: cleanPhone,
        student_location,
        note: note || null,
        available_time_slots: available_time_slots ? JSON.stringify(available_time_slots) : null,
      },
      include: {
        course: {
          select: {
            title: true,
            category: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      message: 'Registration successful',
      registration: {
        id: registration.id,
        course_title: registration.course.title,
        student_name: registration.student_name,
        phone: registration.phone,
        access_token: registration.access_token,
        learn_url: registration.access_token ? `/learn/${registration.access_token}` : null,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create registration' },
      { status: 500 }
    );
  }
}
