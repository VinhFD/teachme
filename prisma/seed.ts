import type { Category, TeacherProfile } from '@prisma/client';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { join } from 'path';
import { stringifySyllabus } from '../shared/syllabus';
import {
  CHILD_CATEGORY_I18N,
  COURSE_TITLE_EN,
  EN_GRAMMAR_SESSIONS,
  PARENT_CATEGORY_I18N,
} from './data/i18n-labels';
import { translateText } from '../lib/translation/translate-text';

const prisma = new PrismaClient();

type SessionSeed = {
  buoi: number;
  tieuDe: string;
  noiDung: string;
  tuVung: string;
};

type CourseSeed = {
  title: string;
  sessionCount: number;
  sessions: SessionSeed[];
};

const CATEGORY_MAP: Record<string, { parentSlug: string; childSlug: string }> = {
  'Lập trình Roblox cơ bản': {
    parentSlug: 'cong-nghe-lap-trinh',
    childSlug: 'lap-trinh-game',
  },
  'Lập trình kéo thả Scratch': {
    parentSlug: 'cong-nghe-lap-trinh',
    childSlug: 'lap-trinh-game',
  },
  'Làm một Website bằng Cursor AI': {
    parentSlug: 'cong-nghe-lap-trinh',
    childSlug: 'lap-trinh-web',
  },
  'Guitar cơ bản': {
    parentSlug: 'nghe-thuat-sang-tao',
    childSlug: 'nhac-cu',
  },
  'Vẽ cơ bản': { parentSlug: 'nghe-thuat-sang-tao', childSlug: 'hoi-hoa' },
  'Thiết kế đồ hoạ cơ bản': {
    parentSlug: 'nghe-thuat-sang-tao',
    childSlug: 'thiet-ke-do-hoa',
  },
  'Thiết kế Video cơ bản': {
    parentSlug: 'nghe-thuat-sang-tao',
    childSlug: 'nhiep-anh',
  },
  'Tài chính cá nhân cho trẻ em': {
    parentSlug: 'ky-nang-song',
    childSlug: 'quan-ly-tai-chinh-ca-nhan',
  },
};

function slugify(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function richText(content: string) {
  return JSON.stringify([{ type: 'text', content }]);
}

function buildSyllabusVi(course: CourseSeed): string {
  const rows = course.sessions.map((session) => ({
    buoi: session.buoi,
    tuVung: session.tuVung,
    nguPhap: '',
    noiDung: `${session.tieuDe}. ${session.noiDung}`,
  }));
  return stringifySyllabus(rows, course.sessionCount);
}

async function buildSyllabusEn(course: CourseSeed): Promise<string> {
  const rows = [];
  for (let index = 0; index < course.sessions.length; index++) {
    const session = course.sessions[index];
    const viText = `${session.tieuDe}. ${session.noiDung}`;
    let noiDung = viText;
    try {
      noiDung = await translateText(viText, 'vi', 'en');
      await new Promise((r) => setTimeout(r, 300));
    } catch {
      noiDung = `Session ${session.buoi}: ${session.tieuDe}. Hands-on practice with core vocabulary.`;
    }
    rows.push({
      buoi: session.buoi,
      tuVung: session.tuVung,
      nguPhap: EN_GRAMMAR_SESSIONS[index] || EN_GRAMMAR_SESSIONS[EN_GRAMMAR_SESSIONS.length - 1],
      noiDung,
    });
  }
  return stringifySyllabus(rows, course.sessionCount);
}

async function clearDatabase() {
  console.log('🗑️  Clearing database...');
  await prisma.submissionFile.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.assignmentAttachment.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.sessionMaterial.deleteMany();
  await prisma.sessionLog.deleteMany();
  await prisma.studyGroup.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.contentBlockTranslation.deleteMany();
  await prisma.contentBlock.deleteMany();
  await prisma.courseTranslation.deleteMany();
  await prisma.categoryTranslation.deleteMany();
  await prisma.course.deleteMany();
  await prisma.category.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.user.deleteMany();
}

function loadCoursesFromDocx(): CourseSeed[] {
  const jsonPath = join(__dirname, 'data', 'khoa-hoc-courses.json');
  return JSON.parse(readFileSync(jsonPath, 'utf-8')) as CourseSeed[];
}

async function main() {
  console.log('🌱 Seeding database (English courses + bilingual translations)...');

  const courseSeeds = loadCoursesFromDocx();
  await clearDatabase();

  const password = await bcrypt.hash('1234', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@teachme.com',
      password_hash: password,
      role: 'admin',
      is_active: true,
    },
  });
  console.log('✅ Admin:', admin.email);

  const teacherUser = await prisma.user.create({
    data: {
      email: 'teacher@teachme.com',
      password_hash: password,
      role: 'teacher',
      is_active: true,
    },
  });

  const teacher: TeacherProfile = await prisma.teacherProfile.create({
    data: {
      user_id: teacherUser.id,
      name: 'TeachMe Instructor',
      nationality: 'Vietnam',
      languages: JSON.stringify(['English', 'Vietnamese']),
      skills: JSON.stringify(
        courseSeeds.map((c) => COURSE_TITLE_EN[c.title] || c.title)
      ),
      bio: richText(
        'TeachMe Skills instructor — STEM, creative arts, and life-skills courses taught in English.'
      ),
      teaching_locations: JSON.stringify(['Hanoi', 'Ho Chi Minh City', 'Online']),
      available_teaching_slots: JSON.stringify([
        'Mon 9:00-11:00',
        'Wed 2:00-4:00 PM',
        'Fri 6:00-8:00 PM',
      ]),
    },
  });
  console.log('✅ Teacher:', teacher.name);

  const parentBySlug = new Map<string, Category>();
  for (const parent of PARENT_CATEGORY_I18N) {
    const created = await prisma.category.create({
      data: {
        slug: parent.slug,
        icon: parent.icon,
        name: parent.en.name,
        description: parent.en.description,
        is_active: true,
        source_locale: 'en',
      },
    });
    await prisma.categoryTranslation.create({
      data: {
        category_id: created.id,
        locale: 'vi',
        name: parent.vi.name,
        description: parent.vi.description,
        auto_generated: false,
      },
    });
    parentBySlug.set(parent.slug, created);
    console.log(`✅ Category: ${created.name} (+ vi)`);
  }

  const childBySlug = new Map<string, Category>();
  for (const child of CHILD_CATEGORY_I18N) {
    const parent = parentBySlug.get(child.parentSlug);
    if (!parent) continue;
    const created = await prisma.category.create({
      data: {
        slug: child.slug,
        icon: child.icon,
        name: child.en.name,
        description: child.en.description,
        parent_id: parent.id,
        is_active: true,
        source_locale: 'en',
      },
    });
    await prisma.categoryTranslation.create({
      data: {
        category_id: created.id,
        locale: 'vi',
        name: child.vi.name,
        description: child.vi.description,
        auto_generated: false,
      },
    });
    childBySlug.set(child.slug, created);
    console.log(`✅ Subcategory: ${created.name} (+ vi)`);
  }

  for (const courseSeed of courseSeeds) {
    const mapping = CATEGORY_MAP[courseSeed.title];
    const category = mapping ? childBySlug.get(mapping.childSlug) : null;
    if (!category) {
      console.warn(`⚠️  Skip (no category): ${courseSeed.title}`);
      continue;
    }

    const titleEn = COURSE_TITLE_EN[courseSeed.title] || courseSeed.title;
    const titleVi = courseSeed.title;
    const firstSession = courseSeed.sessions[0];

    console.log(`📚 Building syllabi: ${titleEn}...`);
    const syllabusEn = await buildSyllabusEn(courseSeed);
    const syllabusVi = buildSyllabusVi(courseSeed);

    let session1TitleEn = 'Introduction';
    if (firstSession?.tieuDe) {
      try {
        session1TitleEn = await translateText(firstSession.tieuDe, 'vi', 'en');
      } catch {
        session1TitleEn = firstSession.tieuDe;
      }
    }

    const course = await prisma.course.create({
      data: {
        id: `course-${slugify(titleEn)}`,
        teacher_id: teacher.id,
        category_id: category.id,
        title: titleEn,
        source_locale: 'en',
        language: 'English',
        session_count: courseSeed.sessionCount,
        syllabus: syllabusEn,
        course_overview: richText(
          `${titleEn} — ${courseSeed.sessionCount} sessions. Session 1: ${session1TitleEn}. All instruction and vocabulary are in English.`
        ),
        learning_outcomes: richText(
          `Complete ${courseSeed.sessionCount} sessions with structured vocabulary (20 words per session), grammar focus, and hands-on projects.`
        ),
        teaching_method: richText(
          'Practice-based learning with mini projects each session and a capstone project at the end.'
        ),
        expected_duration: `${courseSeed.sessionCount} sessions`,
        is_published: true,
      },
    });

    await prisma.courseTranslation.create({
      data: {
        course_id: course.id,
        locale: 'vi',
        title: titleVi,
        syllabus: syllabusVi,
        course_overview: richText(
          `Khóa học ${titleVi} gồm ${courseSeed.sessionCount} buổi. Buổi 1: ${firstSession?.tieuDe || ''}.`
        ),
        learning_outcomes: richText(
          `Hoàn thành ${courseSeed.sessionCount} buổi học theo giáo trình chi tiết (từ vựng tiếng Anh, nội dung thực hành).`
        ),
        teaching_method: richText(
          'Học qua thực hành, dự án nhỏ mỗi buổi và dự án cuối khóa.'
        ),
        expected_duration: `${courseSeed.sessionCount} buổi`,
        auto_generated: false,
      },
    });

    console.log(`✅ Course: ${course.title} (+ vi: ${titleVi})`);
  }

  const catTr = await prisma.categoryTranslation.count();
  const courseTr = await prisma.courseTranslation.count();

  console.log('🎉 Seeding completed!');
  console.log(`📊 Summary:`);
  console.log(`   - Users: ${await prisma.user.count()}`);
  console.log(`   - Teachers: ${await prisma.teacherProfile.count()}`);
  console.log(`   - Categories: ${await prisma.category.count()} (${catTr} vi translations)`);
  console.log(`   - Courses: ${await prisma.course.count()} (${courseTr} vi translations)`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
