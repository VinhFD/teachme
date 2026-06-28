/**
 * Parse "Khóa học.docx" → prisma/seed-courses-from-doc.json
 * Run: npx tsx scripts/parse-khoa-hoc-docx.ts
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const DOCX_GLOB = path.join(process.cwd(), '*.docx');
const OUT = path.join(process.cwd(), 'prisma/seed-courses-from-doc.json');

function findDocx(): string {
  const files = fs.readdirSync(process.cwd()).filter((f) => f.endsWith('.docx'));
  if (files.length === 0) throw new Error('Không tìm thấy file .docx trong thư mục gốc');
  const match =
    files.find((f) => /khoa.*h[oọ]c/i.test(f.normalize('NFC'))) ?? files[0];
  return path.join(process.cwd(), match);
}

function extractText(docxPath: string): string {
  const script = path.join(__dirname, 'extract-docx-text.py');
  return execSync(`python3 "${script}" "${docxPath}"`, {
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024,
  });
}

type SessionRow = {
  buoi: number;
  title: string;
  noiDung: string;
  tuVung: string;
  nguPhap: string;
};

type ParsedCourse = {
  id: string;
  title: string;
  categorySlug: string;
  teacherIndex: number;
  overview: string | null;
  sessions: SessionRow[];
};

const CATEGORY_BY_TITLE: Record<string, string> = {
  roblox: 'lap-trinh-game',
  scratch: 'lap-trinh-game',
  website: 'lap-trinh-web',
  cursor: 'lap-trinh-web',
  guitar: 'nhac-cu',
  'vẽ cơ bản': 'hoi-hoa',
  'đồ hoạ': 'thiet-ke-do-hoa',
  video: 'nhiep-anh',
  'tài chính': 'quan-ly-tai-chinh-ca-nhan',
};

const ID_BY_KEY: Record<string, string> = {
  roblox: 'course-1',
  scratch: 'course-scratch',
  cursor: 'course-cursor-web',
  guitar: 'course-guitar',
  ve: 'course-ve-co-ban',
  dohoa: 'course-thiet-ke-do-hoa',
  video: 'course-thiet-ke-video',
  taichinh: 'course-tai-chinh-tre-em',
};

function resolveCategorySlug(title: string): string {
  const t = title.toLowerCase();
  for (const [key, slug] of Object.entries(CATEGORY_BY_TITLE)) {
    if (t.includes(key)) return slug;
  }
  return 'ky-nang-dac-biet';
}

function resolveCourseId(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('roblox')) return ID_BY_KEY.roblox;
  if (t.includes('scratch')) return ID_BY_KEY.scratch;
  if (t.includes('cursor') || t.includes('website')) return ID_BY_KEY.cursor;
  if (t.includes('guitar')) return ID_BY_KEY.guitar;
  if (t.includes('vẽ cơ bản')) return ID_BY_KEY.ve;
  if (t.includes('đồ hoạ')) return ID_BY_KEY.dohoa;
  if (t.includes('video')) return ID_BY_KEY.video;
  if (t.includes('tài chính')) return ID_BY_KEY.taichinh;
  return `course-${t.replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`;
}

function parseCourse(block: string): ParsedCourse | null {
  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const m = lines[0].match(/^Khoá học: (.+)$/);
  if (!m) return null;

  let title = m[1].trim();
  title = title.replace(/\s*—\s*Phiên bản chi tiết\s*$/i, '');
  title = title.replace(/\s*\(\d+\s*buổi\)\s*$/i, '').trim();

  const sessions: SessionRow[] = [];
  const overviewParts: string[] = [];
  let i = 1;

  while (i < lines.length) {
    const line = lines[i];
    if (
      line === 'STT' ||
      line.startsWith('Tiêu đề buổi') ||
      line.startsWith('Nội dung buổi') ||
      line.startsWith('Từ vựng')
    ) {
      i += 1;
      continue;
    }
    if (/^-+$/.test(line)) {
      i += 1;
      continue;
    }
    if (/^\d+$/.test(line) && Number(line) >= 1 && Number(line) <= 24) {
      const num = Number(line);
      i += 1;
      const sessTitle = lines[i] ?? '';
      i += 1;
      const content = lines[i] ?? '';
      i += 1;
      const vocab = lines[i] ?? '';
      i += 1;
      sessions.push({
        buoi: num,
        title: sessTitle,
        noiDung: content,
        tuVung: vocab,
        nguPhap: sessTitle,
      });
      continue;
    }
    if (!sessions.length && !line.startsWith('Khoá học:')) {
      overviewParts.push(line);
    }
    i += 1;
  }

  const teacherIndex = [
    'roblox',
    'scratch',
    'cursor',
    'guitar',
    'vẽ',
    'đồ hoạ',
    'video',
    'tài chính',
  ].findIndex((k) => title.toLowerCase().includes(k));

  return {
    id: resolveCourseId(title),
    title,
    categorySlug: resolveCategorySlug(title),
    teacherIndex: teacherIndex >= 0 ? teacherIndex % 4 : 0,
    overview: overviewParts.length ? overviewParts.join(' ') : null,
    sessions,
  };
}

function main() {
  const docx = findDocx();
  const text = extractText(docx);
  const parts = text.split(/\n(?=Khoá học: )/);
  const courses = parts.map(parseCourse).filter((c): c is ParsedCourse => c !== null);

  for (const c of courses) {
    if (c.sessions.length !== 24) {
      console.warn(`⚠️  ${c.title}: ${c.sessions.length} buổi (expected 24)`);
    }
  }

  fs.writeFileSync(OUT, JSON.stringify(courses, null, 2), 'utf-8');
  console.log(`✅ Wrote ${courses.length} courses → ${OUT}`);
}

main();
