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
      return NextResponse.json({
        total: 0,
        pending: 0,
      });
    }

    // Get all courses by this teacher
    const courses = await prisma.course.findMany({
      where: { teacher_id: teacherProfile.id },
      select: { id: true },
    });

    const courseIds = courses.map(c => c.id);

    const total = await prisma.registration.count({
      where: {
        course_id: { in: courseIds },
      },
    });

    // For now, all registrations are considered pending
    // You can add status field later
    const pending = total;

    return NextResponse.json({
      total,
      pending,
    });
  } catch (error: any) {
    console.error('Get registrations stats error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
