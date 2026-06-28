/**
 * One-off: fill course-vi-content.json session fields (tieuDe, noiDung) EN→VI.
 * Run: npx tsx scripts/translate-vi-catalog.ts
 */
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { translateText } from '../lib/translation/translate-text';

type ViCourse = {
  title: string;
  description: string;
  learningOutcomes: string;
  teachingMethod: string;
  expectedDuration: string;
  sessions: Array<{ buoi: number; tieuDe: string; noiDung: string; tuVung: string }>;
};

const path = join(process.cwd(), 'prisma/data/course-vi-content.json');
const catalog = JSON.parse(readFileSync(path, 'utf-8')) as Record<string, ViCourse>;

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  let count = 0;
  for (const [slug, course] of Object.entries(catalog)) {
    console.log(`\n📚 ${slug}`);
    for (const session of course.sessions) {
      count++;
      try {
        session.tieuDe = await translateText(session.tieuDe, 'en', 'vi');
        await sleep(1200);
        session.noiDung = await translateText(session.noiDung, 'en', 'vi');
        await sleep(1200);
        console.log(`  ✅ buổi ${session.buoi}`);
      } catch (e) {
        console.warn(`  ⚠️ buổi ${session.buoi}:`, e);
        await sleep(3000);
      }
    }
    writeFileSync(path, JSON.stringify(catalog, null, 2));
  }
  console.log(`\nDone — translated ${count} sessions`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
