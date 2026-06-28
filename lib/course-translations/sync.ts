import { prisma } from '@/lib/prisma';
import type { Locale } from '@/lib/i18n/types';
import { locales } from '@/lib/i18n/types';
import { translateRichContentJson } from '@/lib/translation/translate-rich-content';
import { translateSyllabusJson } from '@/lib/translation/translate-syllabus';
import { translateText } from '@/lib/translation/translate-text';

function resolveSourceLocale(raw: string | null | undefined): Locale {
  if (raw && locales.includes(raw as Locale)) return raw as Locale;
  return 'vi';
}

function targetLocale(source: Locale): Locale {
  return source === 'vi' ? 'en' : 'vi';
}

export type SyncCourseTranslationsResult = {
  courseId: string;
  sourceLocale: Locale;
  targetLocale: Locale;
  success: boolean;
  error?: string;
};

/** Tạo/cập nhật bản dịch song ngữ cho khóa học (gọi khi publish). */
export async function syncCourseTranslations(
  courseId: string
): Promise<SyncCourseTranslationsResult> {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      content_blocks: {
        where: { owner_type: 'course', is_visible: true },
        orderBy: { order_index: 'asc' },
      },
    },
  });

  if (!course) {
    return {
      courseId,
      sourceLocale: 'vi',
      targetLocale: 'en',
      success: false,
      error: 'Course not found',
    };
  }

  const source = resolveSourceLocale(course.source_locale);
  const target = targetLocale(source);

  try {
    const title = await translateText(course.title, source, target);
    await new Promise((r) => setTimeout(r, 400));
    const course_overview = await translateRichContentJson(course.course_overview, source, target);
    await new Promise((r) => setTimeout(r, 400));
    const learning_outcomes = await translateRichContentJson(
      course.learning_outcomes,
      source,
      target
    );
    await new Promise((r) => setTimeout(r, 400));
    const teaching_method = await translateRichContentJson(
      course.teaching_method,
      source,
      target
    );
    await new Promise((r) => setTimeout(r, 400));
    const expected_duration = course.expected_duration
      ? await translateText(course.expected_duration, source, target)
      : null;
    await new Promise((r) => setTimeout(r, 400));
    const syllabus = await translateSyllabusJson(course.syllabus, source, target);

    await prisma.courseTranslation.upsert({
      where: {
        course_id_locale: { course_id: courseId, locale: target },
      },
      create: {
        course_id: courseId,
        locale: target,
        title,
        course_overview,
        learning_outcomes,
        teaching_method,
        expected_duration,
        syllabus,
        auto_generated: true,
      },
      update: {
        title,
        course_overview,
        learning_outcomes,
        teaching_method,
        expected_duration,
        syllabus,
        auto_generated: true,
      },
    });

    for (const block of course.content_blocks) {
      const content_text =
        block.content_text && block.block_type === 'text'
          ? await translateText(block.content_text, source, target)
          : null;
      const file_name = block.file_name
        ? await translateText(block.file_name, source, target)
        : null;

      if (!content_text && !file_name) continue;

      await prisma.contentBlockTranslation.upsert({
        where: {
          content_block_id_locale: {
            content_block_id: block.id,
            locale: target,
          },
        },
        create: {
          content_block_id: block.id,
          locale: target,
          content_text,
          file_name,
        },
        update: {
          content_text,
          file_name,
        },
      });
    }

    return { courseId, sourceLocale: source, targetLocale: target, success: true };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Translation sync failed';
    console.error('syncCourseTranslations:', message);
    return {
      courseId,
      sourceLocale: source,
      targetLocale: target,
      success: false,
      error: message,
    };
  }
}

/** Đồng bộ bản dịch cho mọi khóa đã publish. */
export async function syncAllCourseTranslations(): Promise<{
  total: number;
  succeeded: number;
  failed: number;
  errors: string[];
}> {
  const courses = await prisma.course.findMany({
    where: { is_published: true },
    select: { id: true, title: true },
  });

  let succeeded = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const course of courses) {
    const result = await syncCourseTranslations(course.id);
    if (result.success) {
      succeeded++;
      console.log(`✅ ${course.title}`);
    } else {
      failed++;
      errors.push(`${course.title}: ${result.error}`);
      console.warn(`⚠️  ${course.title}: ${result.error}`);
    }
    await new Promise((r) => setTimeout(r, 800));
  }

  return { total: courses.length, succeeded, failed, errors };
}
