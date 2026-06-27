'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ArrowLeft, BookOpen, User, Clock, MapPin, Phone, Calendar, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { RichContentViewer } from '@/components/shared/rich-content-viewer';
import { TimeSlotPicker } from '@/components/shared/time-slot-picker';
import { CourseCover } from '@/components/shared/course-cover';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import {
  buildDefaultSyllabus,
  formatVocabDisplay,
  normalizeSessionCount,
  parseSyllabus,
} from '@/shared/syllabus';
import { parseScheduleSlots } from '@/shared/study-group';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale, useTranslations } from '@/contexts/locale-context';

interface StudyGroupOption {
  id: string;
  name: string;
  location: string;
  schedule_slots: string | null;
  max_students: number | null;
  _count?: { registrations: number };
}

interface Course {
  id: string;
  title: string;
  syllabus?: string;
  language?: string;
  cover_image_url?: string;
  course_overview?: string;
  learning_outcomes?: string;
  teaching_method?: string;
  expected_duration?: string;
  session_count?: number;
  is_published: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    icon?: string;
  };
  teacher: {
    id: string;
    name?: string;
    avatar_url?: string;
    bio?: string;
    nationality?: string;
  };
  content_blocks?: any[];
  registrations?: any[];
}


const parseTimeSlotToEventRange = (timeSlot?: string): { start: Date; end: Date } | null => {
  if (!timeSlot) return null;

  // Expected format examples:
  // "Thứ 2 9:00-11:00", "Thứ 4 14:00-16:00", "Chủ nhật 14:00-17:00"
  const weekdayMatch = timeSlot.match(/(Thứ\s*[2-7]|Chủ nhật)/i);
  const timeMatch = timeSlot.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!weekdayMatch || !timeMatch) return null;

  const weekdayLabel = weekdayMatch[1].toLowerCase();
  const weekdayMap: Record<string, number> = {
    'chủ nhật': 0,
    'thứ 2': 1,
    'thứ 3': 2,
    'thứ 4': 3,
    'thứ 5': 4,
    'thứ 6': 5,
    'thứ 7': 6,
  };

  const targetWeekday = weekdayMap[weekdayLabel];
  if (targetWeekday === undefined) return null;

  const [, startHourRaw, startMinuteRaw, endHourRaw, endMinuteRaw] = timeMatch;
  const startHour = Number(startHourRaw);
  const startMinute = Number(startMinuteRaw);
  const endHour = Number(endHourRaw);
  const endMinute = Number(endMinuteRaw);

  const now = new Date();
  const base = new Date(now);
  const dayDiff = (targetWeekday - base.getDay() + 7) % 7;
  base.setDate(base.getDate() + dayDiff);

  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), startHour, startMinute, 0);
  const end = new Date(base.getFullYear(), base.getMonth(), base.getDate(), endHour, endMinute, 0);

  // If selected day is today but selected time already passed, move to next week.
  if (start.getTime() <= now.getTime()) {
    start.setDate(start.getDate() + 7);
    end.setDate(end.getDate() + 7);
  }

  return { start, end };
};

const getGoogleByDayFromTimeSlots = (timeSlots: string[]): string | null => {
  const weekdayToByDay: Record<string, string> = {
    'chủ nhật': 'SU',
    'thứ 2': 'MO',
    'thứ 3': 'TU',
    'thứ 4': 'WE',
    'thứ 5': 'TH',
    'thứ 6': 'FR',
    'thứ 7': 'SA',
  };

  const byDays = Array.from(
    new Set(
      timeSlots
        .map((slot) => slot.match(/(Thứ\s*[2-7]|Chủ nhật)/i)?.[1]?.toLowerCase())
        .filter((label): label is string => Boolean(label))
        .map((label) => weekdayToByDay[label])
        .filter((code): code is string => Boolean(code))
    )
  );

  return byDays.length > 0 ? byDays.join(',') : null;
};

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

const buildGoogleCalendarUrl = (
  course: Course,
  selectedTimeSlots: string[],
  t: TranslateFn
) => {
  const now = new Date();
  // Default event time: tomorrow, 09:00 - 10:00 local time.
  const defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0);
  const defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0, 0);
  const parsedRange = parseTimeSlotToEventRange(selectedTimeSlots[0]);
  const start = parsedRange?.start ?? defaultStart;
  const end = parsedRange?.end ?? defaultEnd;

  const formatGoogleDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const eventTitle = t('common.eventTitle', { title: course.title });
  const location = course.teacher.nationality
    ? t('common.inPersonAt', { location: course.teacher.nationality })
    : t('common.onlineMeet');
  const onlineLink =
    typeof window !== 'undefined' ? window.location.href : `https://localhost:3000/course/${course.id}`;
  const description = [
    t('common.teacherLabel', {
      name: course.teacher.name || t('common.teachMeTeacher'),
    }),
    course.expected_duration
      ? t('common.courseDuration', { duration: course.expected_duration })
      : null,
    course.language ? t('common.languageLabel', { language: course.language }) : null,
    selectedTimeSlots.length > 0
      ? t('common.availableTime', { slots: selectedTimeSlots.join(', ') })
      : null,
    '',
    t('common.courseLink'),
    onlineLink,
    '',
    t('common.calendarNote'),
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: eventTitle,
    dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
    details: description,
    location,
  });

  const byDay = getGoogleByDayFromTimeSlots(selectedTimeSlots);
  if (byDay) {
    params.set('recur', `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

export default function CourseDetailPage() {
  const t = useTranslations();
  const { locale } = useLocale();

  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [learnUrl, setLearnUrl] = useState<string | null>(null);
  const [submittedTimeSlots, setSubmittedTimeSlots] = useState<string[]>([]);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [studyGroups, setStudyGroups] = useState<StudyGroupOption[]>([]);
  
  const [formData, setFormData] = useState({
    study_group_id: '',
    student_name: '',
    phone: '',
    student_location: '',
    note: '',
    available_time_slots: [] as string[],
  });

  useEffect(() => {
    fetchCourse();
  }, [courseId, locale]);

  useEffect(() => {
    if (user?.role === 'student' && user.student_profile) {
      setFormData((prev) => ({
        ...prev,
        student_name: user.student_profile?.name || prev.student_name,
        phone: user.student_profile?.phone || prev.phone,
        student_location: user.student_profile?.location || prev.student_location,
      }));
    }
  }, [user]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}?locale=${locale}`);
      if (!response.ok) {
        throw new Error('Course not found');
      }
      const data = await response.json();
      setCourse(data);

      const groupsRes = await fetch(`/api/courses/${courseId}/study-groups`);
      if (groupsRes.ok) {
        setStudyGroups(await groupsRes.json());
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load course');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Validate required fields
      if (!formData.student_name.trim()) {
        toast.error(t('course.detail.errName'));
        setSubmitting(false);
        return;
      }
      if (!formData.phone.trim()) {
        toast.error(t('course.detail.errPhone'));
        setSubmitting(false);
        return;
      }
      if (!formData.student_location.trim()) {
        toast.error(t('course.detail.errLocation'));
        setSubmitting(false);
        return;
      }
      if (studyGroups.length > 0 && !formData.study_group_id) {
        toast.error(t('course.detail.errGroup'));
        setSubmitting(false);
        return;
      }

      // Clean phone number (remove spaces, dashes, etc.)
      const cleanPhone = formData.phone.replace(/\s+/g, '').replace(/[-\/]/g, '');
      
      // Validate phone format
      if (!/^[0-9]{10,11}$/.test(cleanPhone)) {
        toast.error(t('course.detail.errPhoneInvalid'));
        setSubmitting(false);
        return;
      }

      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: courseId,
          study_group_id: formData.study_group_id || null,
          student_name: formData.student_name.trim(),
          phone: cleanPhone,
          student_location: formData.student_location.trim(),
          note: formData.note.trim() || null,
          available_time_slots: formData.available_time_slots.length > 0 ? formData.available_time_slots : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      toast.success(t('course.detail.registerSuccess'));
      setShowSuccess(true);
      setLearnUrl(data.registration?.learn_url || null);
      setSubmittedTimeSlots(formData.available_time_slots);
      setFormData({
        study_group_id: '',
        student_name: '',
        phone: '',
        student_location: '',
        note: '',
        available_time_slots: [],
      });
    } catch (error: any) {
      toast.error(error.message || t('course.detail.registerFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-blue-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  const sessionCount = normalizeSessionCount(course.session_count);
  const syllabusRows =
    parseSyllabus(course.syllabus, sessionCount) ||
    buildDefaultSyllabus(course.title, course.category.name, sessionCount);

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader showBackButton={true} backHref="/" backLabel={t('course.detail.back')} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <CourseCover
              title={course.title}
              coverImageUrl={course.cover_image_url}
              categoryIcon={course.category.icon}
              variant="hero"
            />

            {/* Course Info */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded">
                    {course.category.icon} {course.category.name}
                  </span>
                </div>
                <CardTitle className="text-3xl">{course.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Course Overview - Rich Content */}
                {course.course_overview && (
                  <div>
                    {(() => {
                      try {
                        const overviewBlocks = JSON.parse(course.course_overview);
                        if (Array.isArray(overviewBlocks) && overviewBlocks.length > 0) {
                          return <RichContentViewer content={overviewBlocks} />;
                        }
                      } catch {
                        // If not JSON, treat as plain text
                        return (
                          <p className="text-blue-700 text-base leading-relaxed">
                            {course.course_overview}
                          </p>
                        );
                      }
                      return null;
                    })()}
                  </div>
                )}
                {course.learning_outcomes && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-blue-900">{t('course.detail.learningOutcomes')}</h3>
                    {(() => {
                      try {
                        const outcomesBlocks = JSON.parse(course.learning_outcomes);
                        if (Array.isArray(outcomesBlocks) && outcomesBlocks.length > 0) {
                          return <RichContentViewer content={outcomesBlocks} />;
                        }
                      } catch {
                        // If not JSON, treat as plain text
                        return (
                          <p className="text-blue-700 text-base leading-relaxed whitespace-pre-wrap">
                            {course.learning_outcomes}
                          </p>
                        );
                      }
                      return null;
                    })()}
                  </div>
                )}

                {course.teaching_method && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-blue-900">{t('course.detail.teachingMethod')}</h3>
                    {(() => {
                      try {
                        const methodBlocks = JSON.parse(course.teaching_method);
                        if (Array.isArray(methodBlocks) && methodBlocks.length > 0) {
                          return <RichContentViewer content={methodBlocks} />;
                        }
                      } catch {
                        // If not JSON, treat as plain text
                        return (
                          <p className="text-blue-700 text-base leading-relaxed whitespace-pre-wrap">
                            {course.teaching_method}
                          </p>
                        );
                      }
                      return null;
                    })()}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSyllabusModal(true)}
                    className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                  >
                    {t('course.detail.viewSyllabus')}
                  </button>
                </div>

                {/* Content Blocks */}
                {course.content_blocks && course.content_blocks.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-lg text-blue-900 mb-4">{t('course.detail.detailedContent')}</h3>
                    <RichContentViewer content={course.content_blocks} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Teacher Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  {t('course.detail.teacherSection')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start space-x-4">
                  <Link href={`/teacher/${course.teacher.id}`} className="shrink-0">
                    {course.teacher.avatar_url ? (
                      <img
                        src={course.teacher.avatar_url}
                        alt={course.teacher.name}
                        className="w-16 h-16 rounded-full object-cover hover:opacity-90 transition-opacity"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center hover:bg-blue-200 transition-colors">
                        <User className="w-8 h-8 text-blue-600" />
                      </div>
                    )}
                  </Link>
                  <div>
                    <Link href={`/teacher/${course.teacher.id}`}>
                      <h4 className="font-semibold text-lg text-blue-900 hover:text-blue-700 transition-colors">
                        {course.teacher.name || t('common.defaultTeacherName')}
                      </h4>
                    </Link>
                    {course.teacher.bio && (
                      <div className="text-blue-600 mt-1">
                        {(() => {
                          try {
                            const bioBlocks = JSON.parse(course.teacher.bio);
                            if (Array.isArray(bioBlocks) && bioBlocks.length > 0) {
                              return <RichContentViewer content={bioBlocks} />;
                            }
                          } catch {
                            // If not JSON, treat as plain text
                            return (
                              <p className="text-blue-600">
                                {course.teacher.bio}
                              </p>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    )}
                    {course.teacher.nationality && (
                      <p className="text-sm text-blue-500 mt-1">
                        <MapPin className="w-4 h-4 inline mr-1" />
                        {course.teacher.nationality}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Registration Form Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>{t('course.detail.registerTitle')}</CardTitle>
                <CardDescription>
                  {isStudent
                    ? t('course.detail.registerDescStudent')
                    : t('course.detail.registerDescGuest')}
                </CardDescription>
                {isStudent && (
                  <p className="text-sm text-blue-600 mt-2">
                    <Link href="/student" className="underline font-medium">
                      {t('course.detail.viewMyCourses')}
                    </Link>
                  </p>
                )}
              </CardHeader>
              <CardContent>
                {showSuccess ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{t('course.detail.successTitle')}</h3>
                    <p className="text-blue-600 text-sm mb-4">
                      {t('course.detail.successMessage')}
                    </p>
                    <div className="space-y-3">
                      {learnUrl && (
                        <Link
                          href={learnUrl}
                          className="w-full inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                        >
                          <BookOpen className="w-4 h-4 mr-2" />
                          {t('course.detail.enterLearningPage')}
                        </Link>
                      )}
                      <Button
                        onClick={() => {
                          setShowSuccess(false);
                          setLearnUrl(null);
                        }}
                        variant="outline"
                      >
                        {t('course.detail.registerAnother')}
                      </Button>
                      <a
                        href={buildGoogleCalendarUrl(course, submittedTimeSlots, t)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        {t('common.addToCalendar')}
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {studyGroups.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-blue-700 mb-2">
                          {t('course.detail.selectGroup')} <span className="text-red-500">*</span>
                        </label>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {studyGroups.map((group) => {
                            const slots = parseScheduleSlots(group.schedule_slots);
                            const enrolled = group._count?.registrations ?? 0;
                            const full =
                              group.max_students != null && enrolled >= group.max_students;
                            return (
                              <label
                                key={group.id}
                                className={`block border rounded-lg p-3 cursor-pointer transition-colors ${
                                  formData.study_group_id === group.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-blue-300'
                                } ${full ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                <input
                                  type="radio"
                                  name="study_group"
                                  className="sr-only"
                                  disabled={full}
                                  checked={formData.study_group_id === group.id}
                                  onChange={() =>
                                    setFormData({
                                      ...formData,
                                      study_group_id: group.id,
                                      student_location: group.location,
                                      available_time_slots: slots,
                                    })
                                  }
                                />
                                <p className="font-medium text-sm text-gray-900">{group.name}</p>
                                <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {group.location}
                                </p>
                                {slots.length > 0 && (
                                  <p className="text-xs text-gray-500 mt-1">{slots.join(' · ')}</p>
                                )}
                                {full && (
                                  <p className="text-xs text-red-600 mt-1">{t('course.detail.groupFull')}</p>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="student_name" className="block text-sm font-medium text-blue-700 mb-1">
                        {t('common.name')} <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="student_name"
                        value={formData.student_name}
                        onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                        required
                        placeholder={t('course.detail.namePlaceholder')}
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-blue-700 mb-1">
                        {t('common.phone')} <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        placeholder={t('course.detail.phonePlaceholder')}
                      />
                    </div>

                    <div>
                      <label htmlFor="student_location" className="block text-sm font-medium text-blue-700 mb-1">
                        {t('common.address')} <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="student_location"
                        value={formData.student_location}
                        onChange={(e) => setFormData({ ...formData, student_location: e.target.value })}
                        required
                        placeholder={t('course.detail.locationPlaceholder')}
                      />
                    </div>

                    <div>
                      <label htmlFor="note" className="block text-sm font-medium text-blue-700 mb-1">
                        {t('common.note')}
                      </label>
                      <textarea
                        id="note"
                        value={formData.note}
                        onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder={t('course.detail.notePlaceholder')}
                      />
                    </div>

                    <div>
                      <TimeSlotPicker
                        value={formData.available_time_slots}
                        onChange={(slots) => setFormData({ ...formData, available_time_slots: slots })}
                        label={t('course.detail.availableTime')}
                      />
                    </div>

                    <div className="pt-4 border-t">
                      <div className="space-y-2 mb-4 text-sm text-blue-600">
                        {course.expected_duration && (
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2" />
                            {t('course.detail.durationLabel')} {course.expected_duration}
                          </div>
                        )}
                        {course.language && (
                          <div className="flex items-center">
                            <BookOpen className="w-4 h-4 mr-2" />
                            {t('common.languageLabel', { language: course.language })}
                          </div>
                        )}
                      </div>
                      <Button type="submit" className="w-full" disabled={submitting}>
                        {submitting ? t('course.detail.submitting') : t('course.detail.registerNow')}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />

      {showSyllabusModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 p-4 sm:p-6 flex items-center justify-center"
          onClick={() => setShowSyllabusModal(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-xl bg-white shadow-2xl border border-blue-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-blue-100 px-4 py-4 sm:px-6">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-blue-900">
                  {t('course.detail.syllabusModalTitle', { count: sessionCount })}
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {t('course.detail.syllabusModalCourse')} <span className="font-medium">{course.title}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSyllabusModal(false)}
                className="rounded-md border border-blue-200 px-3 py-1.5 text-sm text-blue-700 hover:bg-blue-50 transition-colors"
              >
                {t('course.detail.close')}
              </button>
            </div>

            <div className="overflow-auto max-h-[70vh]">
              <table className="w-full min-w-[960px] border-collapse">
                <thead className="sticky top-0 bg-blue-50 z-10">
                  <tr>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900 w-14">{t('common.sessionCol')}</th>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900">{t('common.content')}</th>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900 w-48">{t('common.grammarCol')}</th>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900 min-w-[280px]">{t('common.vocabulary20')}</th>
                  </tr>
                </thead>
                <tbody>
                  {syllabusRows.map((row) => {
                    const vocab = formatVocabDisplay(row.tuVung);
                    return (
                    <tr key={row.buoi} className="odd:bg-white even:bg-blue-50/40">
                      <td className="border-b border-blue-100 px-4 py-3 align-top text-sm font-medium text-blue-900">{row.buoi}</td>
                      <td className="border-b border-blue-100 px-4 py-3 align-top text-sm text-blue-800">{row.noiDung}</td>
                      <td className="border-b border-blue-100 px-4 py-3 align-top text-sm text-blue-800">{row.nguPhap}</td>
                      <td className="border-b border-blue-100 px-4 py-3 align-top text-sm text-blue-800 space-y-2">
                        <p><span className="font-medium text-blue-900">{t('common.specialized')}</span> {vocab.specialized || t('common.dash')}</p>
                        <p><span className="font-medium text-blue-900">{t('common.general')}</span> {vocab.general || t('common.dash')}</p>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
