import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { syncCourseTranslations } from '@/lib/course-translations/sync';
import { normalizeSessionCount } from '@/shared/syllabus';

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

    const courses = await prisma.course.findMany({
      where: { teacher_id: teacherProfile.id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
        registrations: {
          select: {
            id: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return NextResponse.json(courses);
  } catch (error: any) {
    console.error('Get courses error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userPayload = await getCurrentUser();
    
    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      title,
      category_id,
      language,
      cover_image_url,
      course_overview, // This will be JSON string of RichContentBlock[]
      syllabus,
      learning_outcomes,
      teaching_method,
      expected_duration,
      session_count,
      is_published,
      content_blocks,
    } = body;

    // Validation
    if (!title || !category_id) {
      return NextResponse.json(
        { error: 'Title and category are required' },
        { status: 400 }
      );
    }

    // Get teacher profile
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: userPayload.userId },
    });

    if (!teacherProfile) {
      return NextResponse.json(
        { error: 'Teacher profile not found. Please complete your profile first.' },
        { status: 404 }
      );
    }

    // Create course
    const course = await prisma.course.create({
      data: {
        teacher_id: teacherProfile.id,
        category_id,
        title,
        language: language || null,
        cover_image_url: cover_image_url || null,
        course_overview: course_overview || null,
        syllabus: syllabus || null,
        learning_outcomes: learning_outcomes || null,
        teaching_method: teaching_method || null,
        expected_duration: expected_duration || null,
        session_count: normalizeSessionCount(session_count),
        is_published: is_published || false,
      },
    });

    // Create content blocks if provided
    if (content_blocks && Array.isArray(content_blocks) && content_blocks.length > 0) {
      const blocksToCreate = content_blocks.map((block: any, index: number) => {
        let content_text = null;
        let content_url = null;
        let file_name = null;

        if (block.type === 'text') {
          content_text = block.content;
        } else if (block.type === 'image' || block.type === 'video' || block.type === 'file') {
          content_url = block.content;
          file_name = block.metadata?.caption || null;
        }

        return {
          owner_type: 'course',
          owner_id: course.id,
          block_type: block.type === 'video' ? 'youtube' : block.type,
          content_text,
          content_url,
          file_name,
          order_index: index,
          is_visible: true,
        };
      });

      await prisma.contentBlock.createMany({
        data: blocksToCreate,
      });
    }

    let translationSync = null;
    if (course.is_published) {
      translationSync = await syncCourseTranslations(course.id);
    }

    return NextResponse.json({ ...course, translation_sync: translationSync });
  } catch (error: any) {
    console.error('Create course error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create course' },
      { status: 500 }
    );
  }
}
