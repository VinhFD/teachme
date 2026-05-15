import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { syncSessionLogs } from '@/lib/lms';
import { prisma } from '@/lib/prisma';
import { syncCourseTranslations } from '@/lib/course-translations/sync';
import { normalizeSessionCount } from '@/shared/syllabus';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userPayload = await getCurrentUser();
    
    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const courseId = params.id;

    // Get teacher profile
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: userPayload.userId },
    });

    if (!teacherProfile) {
      return NextResponse.json(
        { error: 'Teacher profile not found' },
        { status: 404 }
      );
    }

    // Get course and check if it belongs to this teacher
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        teacher_id: teacherProfile.id,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
          },
        },
        content_blocks: {
          where: {
            is_visible: true,
          },
          orderBy: {
            order_index: 'asc',
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(course);
  } catch (error: any) {
    console.error('Get course error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch course' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userPayload = await getCurrentUser();
    
    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const courseId = params.id;
    const body = await request.json();
    const {
      title,
      category_id,
      language,
      cover_image_url,
      course_overview,
      syllabus,
      learning_outcomes,
      teaching_method,
      expected_duration,
      session_count,
      is_published,
      content_blocks,
    } = body;

    // Get teacher profile
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: userPayload.userId },
    });

    if (!teacherProfile) {
      return NextResponse.json(
        { error: 'Teacher profile not found' },
        { status: 404 }
      );
    }

    // Check if course belongs to this teacher
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        teacher_id: teacherProfile.id,
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Prepare course update data (exclude content_blocks)
    const courseUpdateData: any = {};
    if (title !== undefined) courseUpdateData.title = title;
    if (category_id !== undefined) courseUpdateData.category_id = category_id;
    if (language !== undefined) courseUpdateData.language = language;
    if (cover_image_url !== undefined) courseUpdateData.cover_image_url = cover_image_url;
    if (course_overview !== undefined) courseUpdateData.course_overview = course_overview;
    if (syllabus !== undefined) courseUpdateData.syllabus = syllabus;
    if (learning_outcomes !== undefined) courseUpdateData.learning_outcomes = learning_outcomes;
    if (teaching_method !== undefined) courseUpdateData.teaching_method = teaching_method;
    if (expected_duration !== undefined) courseUpdateData.expected_duration = expected_duration;
    if (session_count !== undefined) {
      courseUpdateData.session_count = normalizeSessionCount(session_count);
    }
    if (is_published !== undefined) courseUpdateData.is_published = is_published;

    const becamePublished = is_published === true && !course.is_published;

    // Update course
    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: courseUpdateData,
    });

    if (session_count !== undefined) {
      const count = normalizeSessionCount(session_count);
      const groups = await prisma.studyGroup.findMany({
        where: { course_id: courseId },
        select: { id: true },
      });
      for (const group of groups) {
        await syncSessionLogs(group.id, count);
      }
    }

    // Handle content blocks if provided
    if (content_blocks !== undefined) {
      // Delete existing content blocks for this course
      await prisma.contentBlock.deleteMany({
        where: {
          owner_type: 'course',
          owner_id: courseId,
        },
      });

      // Create new content blocks if provided
      if (Array.isArray(content_blocks) && content_blocks.length > 0) {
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
            owner_id: courseId,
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
    }

    const contentTouched =
      title !== undefined ||
      course_overview !== undefined ||
      syllabus !== undefined ||
      learning_outcomes !== undefined ||
      teaching_method !== undefined ||
      expected_duration !== undefined ||
      content_blocks !== undefined;

    let translationSync = null;
    if (updatedCourse.is_published && (becamePublished || contentTouched)) {
      translationSync = await syncCourseTranslations(courseId);
    }

    return NextResponse.json({
      ...updatedCourse,
      translation_sync: translationSync,
    });
  } catch (error: any) {
    console.error('Update course error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update course' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userPayload = await getCurrentUser();
    
    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const courseId = params.id;

    // Get teacher profile
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { user_id: userPayload.userId },
    });

    if (!teacherProfile) {
      return NextResponse.json(
        { error: 'Teacher profile not found' },
        { status: 404 }
      );
    }

    // Check if course belongs to this teacher
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        teacher_id: teacherProfile.id,
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Delete course
    await prisma.course.delete({
      where: { id: courseId },
    });

    return NextResponse.json({ message: 'Course deleted successfully' });
  } catch (error: any) {
    console.error('Delete course error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete course' },
      { status: 500 }
    );
  }
}
