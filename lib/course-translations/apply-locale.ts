import { applyCategoryLocale } from '@/lib/category-translations/apply-locale';
import type { Locale } from '@/lib/i18n/types';

type CourseTranslationRow = {
  locale: string;
  title: string;
  course_overview: string | null;
  syllabus: string | null;
  learning_outcomes: string | null;
  teaching_method: string | null;
  expected_duration: string | null;
};

type ContentBlockTranslationRow = {
  locale: string;
  content_text: string | null;
  file_name: string | null;
};

type CourseWithRelations = {
  source_locale?: string | null;
  title: string;
  course_overview: string | null;
  syllabus: string | null;
  learning_outcomes: string | null;
  teaching_method: string | null;
  expected_duration: string | null;
  translations?: CourseTranslationRow[];
  category?: {
    name: string;
    slug: string;
    description?: string | null;
    source_locale?: string | null;
    translations?: Array<{ locale: string; name: string; description: string | null }>;
    [key: string]: unknown;
  };
  content_blocks?: Array<{
    id: string;
    content_text: string | null;
    file_name: string | null;
    translations?: ContentBlockTranslationRow[];
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
};

/** Gắn nội dung theo locale (fallback bản gốc nếu chưa có dịch). */
export function applyCourseLocale<T extends CourseWithRelations>(
  course: T,
  locale: Locale
): T {
  const source = (course.source_locale === 'en' ? 'en' : 'vi') as Locale;
  if (locale === source) return course;

  const tr = course.translations?.find((t) => t.locale === locale);
  if (!tr) return course;

  const content_blocks = course.content_blocks?.map((block) => {
    const btr = block.translations?.find((t) => t.locale === locale);
    if (!btr) return block;
    return {
      ...block,
      content_text: btr.content_text ?? block.content_text,
      file_name: btr.file_name ?? block.file_name,
    };
  });

  const category = course.category
    ? applyCategoryLocale(course.category, locale)
    : course.category;

  return {
    ...course,
    title: tr.title || course.title,
    course_overview: tr.course_overview ?? course.course_overview,
    syllabus: tr.syllabus ?? course.syllabus,
    learning_outcomes: tr.learning_outcomes ?? course.learning_outcomes,
    teaching_method: tr.teaching_method ?? course.teaching_method,
    expected_duration: tr.expected_duration ?? course.expected_duration,
    category,
    content_blocks,
  };
}

export function parseLocaleParam(value: string | null): Locale | null {
  if (value === 'vi' || value === 'en') return value;
  return null;
}
