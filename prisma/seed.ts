import type { Category, TeacherProfile } from '@prisma/client';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { stringifySyllabus } from '../shared/syllabus';
import {
  COURSE_CATEGORY_SLUG,
  COURSE_TITLE_EN,
  EN_GRAMMAR_SESSIONS,
  PARENT_CATEGORY_I18N,
} from './data/i18n-labels';
import { translateText } from '../lib/translation/translate-text';
import { syncCourseTranslations } from '../lib/course-translations/sync';
import {
  bilingualRichText,
  translateStringList,
} from '../lib/translation/bilingual-rich-text';
import {
  buildLocalizedStringField,
  stringifyLocalizedArray,
} from '../lib/i18n/localized-json-array';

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
  sourceLocale?: 'en' | 'vi';
  categorySlug?: string;
  description?: string;
  learningOutcomes?: string;
  coverImageUrl?: string;
};

type InstructorSeed = {
  email: string;
  name: string;
  nickname?: string;
  nationality?: string;
  bio: string;
  languages?: string[];
  skills?: string[];
  teachingLocations?: string[];
  availableTeachingSlots?: string[];
  courses: CourseSeed[];
};

const CATEGORY_MAP = COURSE_CATEGORY_SLUG;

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

async function buildSyllabusEn(course: CourseSeed): Promise<string> {
  const isEnglish = course.sourceLocale === 'en';
  const rows = [];
  for (let index = 0; index < course.sessions.length; index++) {
    const session = course.sessions[index];
    const sourceText = `${session.tieuDe}. ${session.noiDung}`;
    let noiDung = sourceText;
    if (!isEnglish) {
      try {
        noiDung = await translateText(sourceText, 'vi', 'en');
        await new Promise((r) => setTimeout(r, 300));
      } catch {
        noiDung = `Session ${session.buoi}: ${session.tieuDe}. Hands-on practice with core vocabulary.`;
      }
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

function loadInstructorCourses(): InstructorSeed[] {
  const jsonPath = join(__dirname, 'data', 'instructor-courses.json');
  return JSON.parse(readFileSync(jsonPath, 'utf-8')) as InstructorSeed[];
}

function courseCoverUrl(titleEn: string, explicit?: string): string | null {
  if (explicit) return explicit;
  const coverPath = join(__dirname, '..', 'public', 'course-covers', `${slugify(titleEn)}.png`);
  if (existsSync(coverPath)) {
    return `/course-covers/${slugify(titleEn)}.png`;
  }
  return null;
}

async function buildInstructorProfileFields(instructor: InstructorSeed) {
  const enLocations = instructor.teachingLocations ?? ['Hanoi, Vietnam'];
  const enSlots =
    instructor.availableTeachingSlots ?? [
      'Mon 9:00-11:00',
      'Wed 2:00-4:00 PM',
      'Sat 10:00-12:00',
    ];
  const enSkills = instructor.skills ?? instructor.courses.map((c) => c.title);
  const enLanguages = instructor.languages ?? ['English'];
  const enNationality = instructor.nationality || 'International';

  const [bio, viLocations, viSlots, viSkills, viLanguages, nationality] =
    await Promise.all([
      bilingualRichText(instructor.bio),
      translateStringList(enLocations),
      translateStringList(enSlots),
      translateStringList(enSkills),
      translateStringList(enLanguages),
      buildLocalizedStringField(enNationality),
    ]);

  return {
    bio,
    nationality,
    languages: stringifyLocalizedArray(enLanguages, viLanguages),
    skills: stringifyLocalizedArray(enSkills, viSkills),
    teaching_locations: stringifyLocalizedArray(enLocations, viLocations),
    available_teaching_slots: stringifyLocalizedArray(enSlots, viSlots),
  };
}

async function createCourseFromSeed(
  teacher: TeacherProfile,
  categoryBySlug: Map<string, Category>,
  courseSeed: CourseSeed
) {
  const categorySlug =
    courseSeed.categorySlug || CATEGORY_MAP[courseSeed.title];
  const category = categorySlug ? categoryBySlug.get(categorySlug) : null;
  if (!category) {
    console.warn(`⚠️  Skip (no category): ${courseSeed.title}`);
    return;
  }

  const isEnglish = courseSeed.sourceLocale === 'en';
  const titleEn = isEnglish
    ? courseSeed.title
    : COURSE_TITLE_EN[courseSeed.title] || courseSeed.title;
  const firstSession = courseSeed.sessions[0];

  console.log(`📚 Building syllabi: ${titleEn}...`);
  const syllabusEn = await buildSyllabusEn(courseSeed);

  let session1TitleEn = firstSession?.tieuDe || 'Introduction';
  if (!isEnglish && firstSession?.tieuDe) {
    try {
      session1TitleEn = await translateText(firstSession.tieuDe, 'vi', 'en');
    } catch {
      session1TitleEn = firstSession.tieuDe;
    }
  }

  const overviewEn =
    courseSeed.description ||
    `${titleEn} — ${courseSeed.sessionCount} sessions. Session 1: ${session1TitleEn}. All instruction and vocabulary are in English.`;
  const outcomesEn =
    courseSeed.learningOutcomes ||
    `Complete ${courseSeed.sessionCount} sessions with structured vocabulary, grammar focus, and hands-on projects.`;
  const methodEn =
    'Practice-based learning with mini projects each session and a capstone project at the end.';

  const coverImageUrl = courseCoverUrl(titleEn, courseSeed.coverImageUrl);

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
      cover_image_url: coverImageUrl,
      course_overview: richText(overviewEn),
      learning_outcomes: richText(outcomesEn),
      teaching_method: richText(methodEn),
      expected_duration: `${courseSeed.sessionCount} sessions`,
      is_published: true,
    },
  });

  const sync = await syncCourseTranslations(course.id);
  if (!sync.success) {
    console.warn(`⚠️  VI translation sync failed for ${titleEn}: ${sync.error}`);
  }

  const titleVi =
    (await prisma.courseTranslation.findUnique({
      where: { course_id_locale: { course_id: course.id, locale: 'vi' } },
      select: { title: true },
    }))?.title ?? titleEn;

  console.log(`✅ Course: ${course.title} (+ vi: ${titleVi})`);
}

async function main() {
  console.log('🌱 Seeding database (instructor courses + bilingual translations)...');

  const instructorSeeds = loadInstructorCourses();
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

  const vinhvuUser = await prisma.user.create({
    data: {
      email: 'vinhvu.coder@gmail.com',
      password_hash: password,
      role: 'student',
      is_active: true,
      student_profile: {
        create: {
          name: 'Vũ Vinh',
          phone: '0972676767',
          location: 'Hà Nội',
        },
      },
    },
  });
  console.log('✅ Dev student (vinhvu):', vinhvuUser.email, '— password: 1234');

  const teacher: TeacherProfile = await prisma.teacherProfile.create({
    data: {
      user_id: teacherUser.id,
      name: 'TeachMe Instructor',
      nationality: JSON.stringify({
        en: 'Vietnam',
        vi: 'Việt Nam',
      }),
      languages: stringifyLocalizedArray(
        ['English', 'Vietnamese'],
        ['Tiếng Anh', 'Tiếng Việt']
      ),
      skills: stringifyLocalizedArray(
        ['Platform demo', 'Course management'],
        ['Demo nền tảng', 'Quản lý khóa học']
      ),
      bio: await bilingualRichText(
        'Default TeachMe Skills teacher account for dashboard testing and course management.'
      ),
      teaching_locations: stringifyLocalizedArray(
        ['Hanoi, Vietnam'],
        ['Hà Nội, Việt Nam']
      ),
      available_teaching_slots: stringifyLocalizedArray(
        ['Mon 9:00-11:00', 'Wed 2:00-4:00 PM', 'Fri 6:00-8:00 PM'],
        ['T2 9:00-11:00', 'T4 14:00-16:00', 'T6 18:00-20:00']
      ),
    },
  });
  console.log('✅ Teacher:', teacher.name, '(no courses — dev account only)');

  const categoryBySlug = new Map<string, Category>();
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
    categoryBySlug.set(parent.slug, created);
    console.log(`✅ Category: ${created.name} (+ vi: ${parent.vi.name})`);
  }

  for (const instructor of instructorSeeds) {
    const instructorUser = await prisma.user.create({
      data: {
        email: instructor.email,
        password_hash: password,
        role: 'teacher',
        is_active: true,
      },
    });

    const profileFields = await buildInstructorProfileFields(instructor);

    const instructorProfile = await prisma.teacherProfile.create({
      data: {
        user_id: instructorUser.id,
        name: instructor.nickname
          ? `${instructor.name} (${instructor.nickname})`
          : instructor.name,
        ...profileFields,
      },
    });
    console.log(`✅ Instructor: ${instructorProfile.name} (${instructor.email})`);

    for (const courseSeed of instructor.courses) {
      await createCourseFromSeed(instructorProfile, categoryBySlug, courseSeed);
    }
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
