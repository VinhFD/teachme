import { stringifySyllabus } from '../shared/syllabus';
import seedCoursesFromDoc from './seed-courses-from-doc.json';

export type DocCourseSeed = (typeof seedCoursesFromDoc)[number];

export function buildCourseFieldsFromDoc(course: DocCourseSeed) {
  const overviewText =
    course.overview ||
    `Khóa học ${course.sessions.length} buổi: ${course.title}. Học từ nền tảng đến dự án cuối khóa.`;

  const lastSessions = course.sessions.slice(-3);
  const learningBullets = [
    'Hoàn thành chương trình 24 buổi theo lộ trình chi tiết',
    'Thực hành qua dự án và bài tập mỗi buổi',
    ...lastSessions.map((s) => `Buổi ${s.buoi}: ${s.title}`),
  ];

  const syllabusRows = course.sessions.map((s) => ({
    buoi: s.buoi,
    noiDung: s.noiDung,
    nguPhap: s.title,
    tuVung: s.tuVung,
  }));

  return {
    course_overview: JSON.stringify([{ type: 'text', content: overviewText }]),
    learning_outcomes: JSON.stringify(
      learningBullets.map((content) => ({ type: 'text', content }))
    ),
    teaching_method: JSON.stringify([
      {
        type: 'text',
        content:
          'Giảng dạy lý thuyết ngắn, thực hành trên lớp, bài tập về nhà và dự án cuối khóa.',
      },
    ]),
    expected_duration: '24 buổi',
    session_count: 24,
    syllabus: stringifySyllabus(syllabusRows, 24),
    language: 'Tiếng Việt',
    is_published: true,
  };
}

export { seedCoursesFromDoc };
