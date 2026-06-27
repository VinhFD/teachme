/** Bilingual labels for seed — courses are English-first (source_locale: en). */

export const PARENT_CATEGORY_I18N = [
  {
    slug: 'nghe-thuat-sang-tao',
    icon: '🎨',
    en: {
      name: 'Arts & Creativity',
      description: 'Courses in arts, music, design, and creative skills',
    },
    vi: {
      name: 'Nghệ thuật & Sáng tạo',
      description: 'Các khóa học về nghệ thuật và sáng tạo',
    },
  },
  {
    slug: 'cong-nghe-lap-trinh',
    icon: '💻',
    en: {
      name: 'Technology & Programming',
      description: 'Courses in technology, coding, and digital skills',
    },
    vi: {
      name: 'Công nghệ & Lập trình',
      description: 'Các khóa học về công nghệ và lập trình',
    },
  },
  {
    slug: 'ky-nang-song',
    icon: '🛠️',
    en: {
      name: 'Life Skills',
      description: 'Courses in everyday and personal development skills',
    },
    vi: {
      name: 'Kỹ năng sống',
      description: 'Các khóa học về kỹ năng sống',
    },
  },
] as const;

export const CHILD_CATEGORY_I18N = [
  {
    slug: 'lap-trinh-game',
    parentSlug: 'cong-nghe-lap-trinh',
    icon: '🎮',
    en: { name: 'Game Development', description: 'Game design and programming courses' },
    vi: { name: 'Lập trình game', description: 'Các khóa học về lập trình game' },
  },
  {
    slug: 'lap-trinh-web',
    parentSlug: 'cong-nghe-lap-trinh',
    icon: '🌐',
    en: { name: 'Web Development', description: 'Web and app development courses' },
    vi: { name: 'Lập trình web', description: 'Các khóa học về lập trình web' },
  },
  {
    slug: 'nhac-cu',
    parentSlug: 'nghe-thuat-sang-tao',
    icon: '🎸',
    en: { name: 'Musical Instruments', description: 'Instrument and music courses' },
    vi: { name: 'Nhạc cụ', description: 'Các khóa học về nhạc cụ' },
  },
  {
    slug: 'hoi-hoa',
    parentSlug: 'nghe-thuat-sang-tao',
    icon: '🖼️',
    en: { name: 'Painting & Drawing', description: 'Visual art and drawing courses' },
    vi: { name: 'Hội họa', description: 'Các khóa học về hội họa' },
  },
  {
    slug: 'thiet-ke-do-hoa',
    parentSlug: 'nghe-thuat-sang-tao',
    icon: '🎨',
    en: { name: 'Graphic Design', description: 'Graphic and visual design courses' },
    vi: { name: 'Thiết kế đồ họa', description: 'Các khóa học về thiết kế đồ họa' },
  },
  {
    slug: 'nhiep-anh',
    parentSlug: 'nghe-thuat-sang-tao',
    icon: '📷',
    en: { name: 'Photography & Video', description: 'Photo and video production courses' },
    vi: { name: 'Nhiếp ảnh', description: 'Các khóa học về nhiếp ảnh và video' },
  },
  {
    slug: 'quan-ly-tai-chinh-ca-nhan',
    parentSlug: 'ky-nang-song',
    icon: '💰',
    en: {
      name: 'Personal Finance',
      description: 'Money management and financial literacy courses',
    },
    vi: {
      name: 'Quản lý tài chính cá nhân',
      description: 'Các khóa học về quản lý tài chính cá nhân',
    },
  },
] as const;

/** Vietnamese title from docx → English course title */
export const COURSE_TITLE_EN: Record<string, string> = {
  'Lập trình Roblox cơ bản': 'Roblox Programming Basics',
  'Lập trình kéo thả Scratch': 'Scratch Drag-and-Drop Programming',
  'Làm một Website bằng Cursor AI': 'Build a Website with Cursor AI',
  'Guitar cơ bản': 'Guitar Basics',
  'Vẽ cơ bản': 'Drawing Basics',
  'Thiết kế đồ hoạ cơ bản': 'Graphic Design Basics',
  'Thiết kế Video cơ bản': 'Video Production Basics',
  'Tài chính cá nhân cho trẻ em': 'Personal Finance for Kids',
};

export const EN_GRAMMAR_SESSIONS = [
  'Introduction to key topic vocabulary and classroom language',
  'Present simple for describing tools, actions, and routines',
  'Present continuous for ongoing activities and practice',
  'Imperatives and instructions for tutorials and demos',
  'Question forms: What / How / Why in class discussion',
  'Countable and uncountable nouns in project work',
  'Comparatives and superlatives when reviewing work',
  'Modal verbs: can / should / must in guidelines',
  'Past simple for reflecting on completed exercises',
  'Future with going to for planning next steps',
  'Prepositions of place and movement in projects',
  'Linking words: and, but, because, so',
  'Describing processes step by step',
  'Giving and receiving feedback politely',
  'Collaboration language for pair and group work',
  'Presentation openings and closings',
  'Passive voice basics in instructions and guides',
  'Conditionals type 1 for project scenarios',
  'Review of session vocabulary in context',
  'Problem-solving language and troubleshooting',
  'Project milestone check-in language',
  'Self-assessment and peer review phrases',
  'Final presentation and demonstration language',
  'Course wrap-up, reflection, and next learning goals',
];
