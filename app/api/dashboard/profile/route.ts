import { NextRequest, NextResponse } from 'next/server';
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
      // Create empty profile if doesn't exist
      const newProfile = await prisma.teacherProfile.create({
        data: {
          user_id: userPayload.userId,
        },
      });
      return NextResponse.json(newProfile);
    }

    return NextResponse.json(teacherProfile);
  } catch (error: any) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userPayload = await getCurrentUser();
    
    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Get or create teacher profile
    let teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: userPayload.userId },
    });

    if (!teacherProfile) {
      teacherProfile = await prisma.teacherProfile.create({
        data: {
          user_id: userPayload.userId,
          ...body,
        },
      });
    } else {
      teacherProfile = await prisma.teacherProfile.update({
        where: { id: teacherProfile.id },
        data: body,
      });
    }

    return NextResponse.json(teacherProfile);
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update profile' },
      { status: 500 }
    );
  }
}
