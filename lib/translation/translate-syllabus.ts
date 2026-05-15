import type { Locale } from '@/lib/i18n/types';
import type { SyllabusRow } from '@/shared/syllabus';
import { translateText } from './translate-text';

export async function translateSyllabusJson(
  json: string | null | undefined,
  from: Locale,
  to: Locale
): Promise<string | null> {
  if (!json?.trim()) return json ?? null;
  try {
    const rows = JSON.parse(json) as SyllabusRow[];
    if (!Array.isArray(rows)) return json;
    const translated = await Promise.all(
      rows.map(async (row) => ({
        ...row,
        noiDung: row.noiDung ? await translateText(row.noiDung, from, to) : row.noiDung,
        nguPhap: row.nguPhap ? await translateText(row.nguPhap, from, to) : row.nguPhap,
        tuVung: row.tuVung ? await translateText(row.tuVung, from, to) : row.tuVung,
      }))
    );
    return JSON.stringify(translated);
  } catch {
    return json;
  }
}
