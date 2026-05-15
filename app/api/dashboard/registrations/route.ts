import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const userPayload = await getCurrentUser();
    
    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get teacher profile
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: userPayload.userId },
    });

    if (!teacherProfile) {
      return NextResponse.json([]);
    }

    // Get all courses by this teacher
    const courses = await prisma.course.findMany({
      where: { teacher_id: teacherProfile.id },
      select: { id: true },
    });

    const courseIds = courses.map(c => c.id);

    if (courseIds.length === 0) {
      return NextResponse.json([]);
    }

    // Get all registrations for these courses
    const registrations = await prisma.registration.findMany({
      where: {
        course_id: { in: courseIds },
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            category: {
              select: {
                name: true,
                icon: true,
              },
            },
          },
        },
        study_group: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return NextResponse.json(registrations);
  } catch (error: any) {
    console.error('Get registrations error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch registrations' },
      { status: 500 }
    );
  }
}
