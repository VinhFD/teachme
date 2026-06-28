import { readFileSync } from 'fs';
import { join } from 'path';
import { stringifySyllabus } from '@/shared/syllabus';
import { EN_GRAMMAR_SESSIONS } from '@/prisma/data/i18n-labels';

export type ViCourseContent = {
  title: string;
  description: string;
  learningOutcomes: string;
  teachingMethod: string;
  expectedDuration: string;
  sessions: Array<{
    buoi: number;
    tieuDe: string;
    noiDung: string;
    tuVung: string;
  }>;
};

let cache: Record<string, ViCourseContent> | null = null;

export function loadStaticViCatalog(): Record<string, ViCourseContent> {
  if (cache) return cache;
  const path = join(process.cwd(), 'prisma/data/course-vi-content.json');
  cache = JSON.parse(readFileSync(path, 'utf-8')) as Record<string, ViCourseContent>;
  return cache;
}

export function buildStaticViSyllabus(
  slug: string,
  sessionCount: number
): string | null {
  const entry = loadStaticViCatalog()[slug];
  if (!entry?.sessions?.length) return null;
  const rows = entry.sessions.map((session, index) => ({
    buoi: session.buoi,
    tuVung: session.tuVung,
    nguPhap: '',
    noiDung: `${session.tieuDe}. ${session.noiDung}`,
  }));
  return stringifySyllabus(rows, sessionCount);
}

export function getStaticViContent(slug: string): ViCourseContent | null {
  return loadStaticViCatalog()[slug] ?? null;
}
