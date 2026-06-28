/** Bilingual labels for seed — courses are English-first (source_locale: en). */

export const PARENT_CATEGORY_I18N = [
  {
    slug: 'my-thuat-sang-tao',
    icon: '🎨',
    en: {
      name: 'Fine Arts & Creativity',
      description: 'Drawing, design, video, and visual arts courses',
    },
    vi: {
      name: 'Mỹ thuật & Sáng tạo',
      description: 'Các khóa học mỹ thuật, thiết kế và sáng tạo',
    },
  },
  {
    slug: 'cong-nghe-lap-trinh',
    icon: '💻',
    en: {
      name: 'Technology & Programming',
      description: 'Coding, game dev, web, and digital technology courses',
    },
    vi: {
      name: 'Công nghệ & Lập trình',
      description: 'Các khóa học công nghệ và lập trình',
    },
  },
  {
    slug: 'am-nhac-va-van-dong',
    icon: '🎸',
    en: {
      name: 'Music & Movement',
      description: 'Music, instruments, sports, and physical activity courses',
    },
    vi: {
      name: 'Âm nhạc & Vận động',
      description: 'Các khóa học âm nhạc và vận động',
    },
  },
  {
    slug: 'ky-nang-song',
    icon: '🛠️',
    en: {
      name: 'Life Skills',
      description: 'Everyday skills, communication, and personal development',
    },
    vi: {
      name: 'Kỹ năng sống',
      description: 'Các khóa học kỹ năng sống',
    },
  },
  {
    slug: 'tai-chinh-khoi-nghiep',
    icon: '💰',
    en: {
      name: 'Finance & Entrepreneurship',
      description: 'Personal finance, business, and startup skills',
    },
    vi: {
      name: 'Tài chính & Khởi nghiệp',
      description: 'Các khóa học tài chính và khởi nghiệp',
    },
  },
] as const;

/** @deprecated Subcategories removed — courses attach to parent categories directly. */
export const CHILD_CATEGORY_I18N = [] as const;

/** Map old category slug → new parent slug (for DB migration). */
export const LEGACY_CATEGORY_SLUG_MAP: Record<string, string> = {
  'nghe-thuat-sang-tao': 'my-thuat-sang-tao',
  'hoi-hoa': 'my-thuat-sang-tao',
  'thiet-ke-do-hoa': 'my-thuat-sang-tao',
  'nhiep-anh': 'my-thuat-sang-tao',
  'nghe-thuat-khac': 'my-thuat-sang-tao',
  'lap-trinh-game': 'cong-nghe-lap-trinh',
  'lap-trinh-web': 'cong-nghe-lap-trinh',
  'lap-trinh-mobile': 'cong-nghe-lap-trinh',
  ai: 'cong-nghe-lap-trinh',
  'khoa-hoc-du-lieu': 'cong-nghe-lap-trinh',
  'cong-nghe-khac': 'cong-nghe-lap-trinh',
  'tin-hoc-van-phong': 'cong-nghe-lap-trinh',
  'thiet-ke-ui-ux': 'cong-nghe-lap-trinh',
  'nhac-cu': 'am-nhac-va-van-dong',
  'am-nhac': 'am-nhac-va-van-dong',
  yoga: 'am-nhac-va-van-dong',
  'the-duc': 'am-nhac-va-van-dong',
  'vo-thuat': 'am-nhac-va-van-dong',
  'boi-loi': 'am-nhac-va-van-dong',
  'nhay-mua': 'am-nhac-va-van-dong',
  'chay-bo': 'am-nhac-va-van-dong',
  'dap-xe': 'am-nhac-va-van-dong',
  'bong-da': 'am-nhac-va-van-dong',
  'bong-ro': 'am-nhac-va-van-dong',
  tennis: 'am-nhac-va-van-dong',
  'cau-long': 'am-nhac-va-van-dong',
  pickleball: 'am-nhac-va-van-dong',
  'the-thao-khac': 'am-nhac-va-van-dong',
  'quan-ly-tai-chinh-ca-nhan': 'tai-chinh-khoi-nghiep',
  'kinh-doanh': 'tai-chinh-khoi-nghiep',
  marketing: 'tai-chinh-khoi-nghiep',
  'tai-chinh': 'tai-chinh-khoi-nghiep',
  'ky-nang-mem': 'tai-chinh-khoi-nghiep',
  'khoi-nghiep': 'tai-chinh-khoi-nghiep',
  'kinh-doanh-khac': 'tai-chinh-khoi-nghiep',
  'sua-chua': 'ky-nang-song',
  'may-va': 'ky-nang-song',
  'don-dep': 'ky-nang-song',
  'ky-nang-song-doc-lap': 'ky-nang-song',
  'so-cuu': 'ky-nang-song',
  'quan-ly-thoi-gian': 'ky-nang-song',
  'giao-tiep': 'ky-nang-song',
  'ky-nang-song-khac': 'ky-nang-song',
};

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

/** Vietnamese docx title → parent category slug */
export const COURSE_CATEGORY_SLUG: Record<string, string> = {
  'Lập trình Roblox cơ bản': 'cong-nghe-lap-trinh',
  'Lập trình kéo thả Scratch': 'cong-nghe-lap-trinh',
  'Làm một Website bằng Cursor AI': 'cong-nghe-lap-trinh',
  'Guitar cơ bản': 'am-nhac-va-van-dong',
  'Vẽ cơ bản': 'my-thuat-sang-tao',
  'Thiết kế đồ hoạ cơ bản': 'my-thuat-sang-tao',
  'Thiết kế Video cơ bản': 'my-thuat-sang-tao',
  'Tài chính cá nhân cho trẻ em': 'tai-chinh-khoi-nghiep',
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
