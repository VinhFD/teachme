import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { course_id, student_name, phone, student_location, note, available_time_slots } = body;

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

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        course_id,
        student_name,
        phone: phone.replace(/\s+/g, ''),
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
