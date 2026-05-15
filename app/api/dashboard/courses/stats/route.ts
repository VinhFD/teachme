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
        published: 0,
        draft: 0,
      });
    }

    const [total, published, draft] = await Promise.all([
      prisma.course.count({
        where: { teacher_id: teacherProfile.id },
      }),
      prisma.course.count({
        where: {
          teacher_id: teacherProfile.id,
          is_published: true,
        },
      }),
      prisma.course.count({
        where: {
          teacher_id: teacherProfile.id,
          is_published: false,
        },
      }),
    ]);

    return NextResponse.json({
      total,
      published,
      draft,
    });
  } catch (error: any) {
    console.error('Get courses stats error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
