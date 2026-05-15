/** Default when course has no session_count set */
export const DEFAULT_SESSION_COUNT = 24;
/** @deprecated use DEFAULT_SESSION_COUNT or course.session_count */
export const SYLLABUS_SESSION_COUNT = DEFAULT_SESSION_COUNT;

export function normalizeSessionCount(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return DEFAULT_SESSION_COUNT;
  return Math.min(Math.floor(n), 96);
}
export const VOCAB_WORD_COUNT = 20;
export const VOCAB_SPECIALIZED_COUNT = 10;
export const VOCAB_GENERAL_COUNT = 10;

export interface SyllabusRow {
  buoi: number;
  tuVung: string;
  nguPhap: string;
  noiDung: string;
}

const pickAt = <T,>(list: T[], index: number, fallback: T): T => {
  if (list[index] !== undefined) return list[index];
  if (list.length === 0) return fallback;
  return list[index % list.length];
};

const GENERAL_VOCAB_POOL = [
  'learn', 'study', 'practice', 'review', 'understand', 'explain', 'discuss', 'compare', 'summarize', 'progress',
  'improve', 'focus', 'goal', 'skill', 'example', 'question', 'answer', 'feedback', 'teamwork', 'confidence',
  'listen', 'speak', 'read', 'write', 'think', 'plan', 'organize', 'present', 'reflect', 'achieve',
  'motivation', 'effort', 'patience', 'curiosity', 'creativity', 'accuracy', 'fluency', 'clarity', 'logic', 'habit',
];

const DEFAULT_SPECIALIZED_VOCAB = [
  'topic, concept, method, technique, application, analysis, evaluation, presentation, collaboration, assessment',
  'introduction, overview, objective, strategy, exercise, demonstration, discussion, summary, reflection, homework',
  'context, vocabulary, grammar, pronunciation, comprehension, production, interaction, accuracy, fluency, confidence',
  'research, evidence, argument, conclusion, hypothesis, experiment, measurement, observation, inference, report',
  'project, milestone, deadline, resource, tool, workflow, quality, improvement, feedback, outcome',
  'case study, scenario, role-play, peer review, self-check, revision, extension, enrichment, mastery, portfolio',
];

const splitWords = (value: string): string[] =>
  value
    .split(/[,;|]/)
    .map((word) => word.trim())
    .filter(Boolean);

const expandWords = (words: string[], count: number): string[] => {
  if (words.length === 0) {
    return Array.from({ length: count }, () => 'skill');
  }
  return Array.from({ length: count }, (_, index) => words[index % words.length]);
};

const pickGeneralWords = (sessionIndex: number): string[] => {
  const start = (sessionIndex * VOCAB_GENERAL_COUNT) % GENERAL_VOCAB_POOL.length;
  return Array.from(
    { length: VOCAB_GENERAL_COUNT },
    (_, offset) => GENERAL_VOCAB_POOL[(start + offset) % GENERAL_VOCAB_POOL.length]
  );
};

export const buildSessionVocab = (specializedSeed: string, sessionIndex: number): string => {
  const specialized = expandWords(splitWords(specializedSeed), VOCAB_SPECIALIZED_COUNT);
  const general = pickGeneralWords(sessionIndex);
  return [...specialized, ...general].join(', ');
};

export const formatVocabDisplay = (tuVung: string) => {
  const words = splitWords(tuVung);
  return {
    specialized: words.slice(0, VOCAB_SPECIALIZED_COUNT).join(', '),
    general: words.slice(VOCAB_SPECIALIZED_COUNT, VOCAB_WORD_COUNT).join(', '),
  };
};

const DEFAULT_GRAMMAR: string[] = [
  'Hiện tại đơn và mẫu câu giới thiệu chủ đề học',
  'Hiện tại tiếp diễn trong mô tả hoạt động',
  'Quá khứ đơn và kể lại quá trình thực hành',
  'Tương lai gần (be going to) và lập kế hoạch',
  'Động từ khuyết thiếu: can / should / must',
  'So sánh hơn - so sánh nhất',
  'Câu điều kiện loại 1',
  'Câu bị động cơ bản',
  'Mệnh đề quan hệ who / which / that',
  'Reported speech trong thảo luận nhóm',
  'Liên từ học thuật however / therefore / although',
  'Ôn tập tổng hợp và thuyết trình cuối khóa',
  'Present perfect và mô tả kinh nghiệm học tập',
  'Past continuous trong mô tả quá trình',
  'Future perfect và lập kế hoạch dài hạn',
  'Modal verbs nâng cao: might / could / would',
  'Câu điều kiện loại 2',
  'Câu gián tiếp (reported speech) nâng cao',
  'Giới từ phức hợp và cụm động từ',
  'Mạo từ và danh từ không đếm được',
  'Cấu trúc câu phức với although / despite',
  'Thể bị động nâng cao',
  'Ôn tập giữa kỳ và thực hành tổng hợp',
  'Thuyết trình cuối khóa và đánh giá năng lực',
];

const DEFAULT_CONTENT: string[] = [
  'Định hướng khóa học, đánh giá đầu vào và mục tiêu cá nhân.',
  'Luyện từ vựng theo bối cảnh thực tế của chủ đề.',
  'Rèn kỹ năng đọc hiểu, xác định ý chính và từ khóa.',
  'Thực hành viết ngắn theo mẫu câu chuẩn.',
  'Thảo luận nhóm và phản biện tình huống thực tế.',
  'Bài tập ứng dụng và sửa lỗi thường gặp.',
  'Luyện bài tập theo chuẩn THCS - THPT.',
  'Kết hợp nghe - nói - đọc - viết trong một nhiệm vụ.',
  'Mở rộng kiến thức chuyên đề nâng cao vừa sức.',
  'Làm dự án nhỏ theo nhóm, tăng năng lực tự học.',
  'Ôn tập có hệ thống và củng cố điểm yếu.',
  'Đánh giá cuối kỳ và kế hoạch học tiếp theo.',
  'Đánh giá tiến độ giữa khóa và điều chỉnh mục tiêu học tập.',
  'Mở rộng từ vựng chuyên ngành, học theo ngữ cảnh thực tế.',
  'Rèn kỹ năng nghe hiểu với tốc độ và độ khó cao hơn.',
  'Thực hành nói theo tình huống mô phỏng.',
  'Viết đoạn văn mở rộng và liên kết ý logic.',
  'Phân tích case study và đưa ra giải pháp.',
  'Làm việc nhóm với vai trò rõ ràng trong dự án.',
  'Tích hợp kỹ năng phản biện và tư duy phản biện.',
  'Luyện tập mô phỏng bài kiểm tra/đánh giá.',
  'Hoàn thiện dự án học tập có sản phẩm cụ thể.',
  'Ôn tập tổng hợp kiến thức nửa sau khóa học.',
  'Đánh giá cuối khóa, phản hồi cá nhân và lộ trình tiếp theo.',
];

type TopicPreset = {
  keywords: string[];
  vocab: string[];
  content?: string[];
};

const TOPIC_PRESETS: TopicPreset[] = [
  {
    keywords: ['guitar', 'nhạc cụ', 'âm nhạc'],
    vocab: [
      'chord, fret, string, rhythm, melody, harmony, tuning, pitch, strum, pluck',
      'major chord, minor chord, strumming, picking, downstroke, upstroke, capo, voicing, progression, cadence',
      'tempo, beat, metronome, timing, pulse, accent, syncopation, groove, count-in, subdivision',
      'scale, finger exercise, technique, posture, warm-up, dexterity, coordination, hand position, relaxation, control',
      'intro, verse, chorus, bridge, hook, riff, form, section, transition, outro',
      'acoustic, electric, tone, tuning, amplifier, pickup, volume, timbre, resonance, sustain',
      'fingerstyle, arpeggio, pattern, dynamics, thumb, index, rolling, bass line, texture, articulation',
      'lead guitar, backing track, improvisation, lick, phrasing, bend, slide, vibrato, motif, solo',
      'barre chord, transition, accuracy, endurance, pressure, clarity, stamina, muscle memory, drill, consistency',
      'song arrangement, practice log, performance, confidence, setlist, rehearsal, cue, stage setup, monitor, feedback',
      'stage presence, expression, musicality, interpretation, audience, engagement, body language, timing, energy, delivery',
      'final performance, repertoire, self-review, next plan, recording, critique, improvement, showcase, certificate, roadmap',
    ],
    content: [
      'Làm quen đàn guitar, tư thế ngồi/đứng, cách cầm pick và chỉnh dây chuẩn.',
      'Học hợp âm cơ bản và nhịp gảy đơn giản cho người mới bắt đầu.',
      'Luyện chuyển hợp âm mượt, giữ nhịp ổn định với metronome.',
      'Thực hành các mẫu đệm phổ biến trong bài hát thiếu niên.',
      'Rèn kỹ thuật tay trái/tay phải để giảm rè và tăng độ chính xác.',
      'Ứng dụng hợp âm vào bài hát mức sơ cấp phù hợp THCS.',
      'Làm quen fingerstyle cơ bản và đọc tab đơn giản.',
      'Luyện câu lead ngắn, phát triển cảm âm và phản xạ tay.',
      'Xử lý hợp âm chặn, tăng tốc độ và độ bền khi chơi liên tục.',
      'Phân tích cấu trúc bài hát và tự xây dựng bản đệm.',
      'Tập biểu diễn trước nhóm, sửa lỗi kỹ thuật và phong thái.',
      'Biểu diễn cuối khóa 1-2 bài hoàn chỉnh và định hướng trung cấp.',
    ],
  },
  {
    keywords: ['lập trình', 'javascript', 'react', 'web', 'node', 'công nghệ', 'ai'],
    vocab: [
      'algorithm, variable, function, debug, syntax, logic, loop, condition, input, output',
      'frontend, backend, full-stack, framework, library, runtime, compile, render, route, layout',
      'database, query, schema, table, record, index, relation, migration, seed, transaction',
      'API, endpoint, request, response, status code, payload, header, method, REST, client',
      'component, props, state, hook, lifecycle, event, handler, context, reuse, composition',
      'deploy, server, hosting, domain, environment, build, release, pipeline, config, monitor',
      'authentication, token, session, security, password, hash, permission, role, access, protect',
      'performance, optimization, caching, latency, benchmark, profiling, bundle, lazy load, throttle, debounce',
      'testing, bug report, unit test, integration, mock, assertion, coverage, regression, QA, fix',
      'repository, branch, merge, pull request, commit, diff, conflict, review, version, changelog',
      'requirement, user story, sprint, backlog, estimate, priority, milestone, stakeholder, scope, deliverable',
      'portfolio, demo, presentation, interview, showcase, readme, documentation, architecture, roadmap, certification',
    ],
  },
  {
    keywords: ['toán', 'vật lý', 'hóa', 'sinh', 'khoa học'],
    vocab: [
      'hypothesis, experiment, variable, data, observation, control, sample, result, validity, reliability',
      'measurement, unit, accuracy, method, instrument, calibration, precision, scale, error, recording',
      'force, motion, velocity, acceleration, friction, gravity, momentum, vector, equilibrium, Newton',
      'energy, power, efficiency, system, work, heat, transfer, conservation, renewable, consumption',
      'atom, molecule, reaction, solution, bond, element, compound, catalyst, balance, equation',
      'cell, tissue, organ, organism, membrane, nucleus, metabolism, enzyme, DNA, ecosystem',
      'equation, graph, function, theorem, coordinate, slope, intercept, polynomial, derivative, integral',
      'analysis, evidence, conclusion, inference, claim, reasoning, pattern, correlation, causation, critique',
      'probability, statistic, trend, sample, mean, median, mode, distribution, variance, interpretation',
      'model, simulation, prediction, error, assumption, parameter, validation, scenario, forecast, limitation',
      'research, citation, source, reference, journal, abstract, methodology, finding, peer review, ethics',
      'summary, reflection, scientific report, presentation, diagram, label, unit, appendix, conclusion, recommendation',
    ],
  },
];

const fallbackRows = (sessionCount: number): SyllabusRow[] =>
  Array.from({ length: sessionCount }, (_, index) => ({
    buoi: index + 1,
    tuVung: buildSessionVocab(pickAt(DEFAULT_SPECIALIZED_VOCAB, index, ''), index),
    nguPhap: pickAt(DEFAULT_GRAMMAR, index, ''),
    noiDung: pickAt(DEFAULT_CONTENT, index, ''),
  }));

const getPreset = (title: string, categoryName?: string): TopicPreset | null => {
  const text = `${title} ${categoryName || ''}`.toLowerCase();
  return TOPIC_PRESETS.find((preset) => preset.keywords.some((keyword) => text.includes(keyword))) || null;
};

export const buildDefaultSyllabus = (
  title: string,
  categoryName?: string,
  sessionCount: number = DEFAULT_SESSION_COUNT
): SyllabusRow[] => {
  const count = normalizeSessionCount(sessionCount);
  const preset = getPreset(title, categoryName);
  const rows = fallbackRows(count);

  return rows.map((row, index) => ({
    ...row,
    tuVung: buildSessionVocab(pickAt(preset?.vocab || [], index, pickAt(DEFAULT_SPECIALIZED_VOCAB, index, '')), index),
    noiDung: pickAt(preset?.content || [], index, row.noiDung),
  }));
};

export const parseSyllabus = (
  value?: string | null,
  sessionCount: number = DEFAULT_SESSION_COUNT
): SyllabusRow[] | null => {
  if (!value) return null;
  const count = normalizeSessionCount(sessionCount);
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return null;

    const rows = parsed
      .filter((item) => item && typeof item === 'object')
      .map((item, index) => ({
        buoi: Number(item.buoi) || index + 1,
        tuVung: String(item.tuVung || ''),
        nguPhap: String(item.nguPhap || ''),
        noiDung: String(item.noiDung || ''),
      }))
      .slice(0, count);

    if (rows.length === 0) return null;

    while (rows.length < count) {
      const nextIndex = rows.length;
      rows.push({
        buoi: nextIndex + 1,
        tuVung: buildSessionVocab(pickAt(DEFAULT_SPECIALIZED_VOCAB, nextIndex, ''), nextIndex),
        nguPhap: pickAt(DEFAULT_GRAMMAR, nextIndex, ''),
        noiDung: pickAt(DEFAULT_CONTENT, nextIndex, ''),
      });
    }

    return rows;
  } catch {
    return null;
  }
};

export const resizeSyllabusRows = (
  rows: SyllabusRow[],
  sessionCount: number,
  title = '',
  categoryName = ''
): SyllabusRow[] => {
  const count = normalizeSessionCount(sessionCount);
  const defaults = buildDefaultSyllabus(title, categoryName, count);
  const trimmed = rows.slice(0, count).map((row, index) => ({ ...row, buoi: index + 1 }));
  while (trimmed.length < count) {
    trimmed.push(defaults[trimmed.length]);
  }
  return trimmed;
};

export const stringifySyllabus = (
  rows: SyllabusRow[],
  sessionCount?: number
): string => {
  const count = normalizeSessionCount(sessionCount ?? rows.length);
  return JSON.stringify(
    rows.slice(0, count).map((row, index) => ({
      buoi: index + 1,
      tuVung: row.tuVung || '',
      nguPhap: row.nguPhap || '',
      noiDung: row.noiDung || '',
    }))
  );
};
