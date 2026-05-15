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
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { buildDefaultSyllabus, formatVocabDisplay, parseSyllabus } from '@/shared/syllabus';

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

const buildGoogleCalendarUrl = (course: Course, selectedTimeSlots: string[]) => {
  const now = new Date();
  // Default event time: tomorrow, 09:00 - 10:00 local time.
  const defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0);
  const defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0, 0);
  const parsedRange = parseTimeSlotToEventRange(selectedTimeSlots[0]);
  const start = parsedRange?.start ?? defaultStart;
  const end = parsedRange?.end ?? defaultEnd;

  const formatGoogleDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const eventTitle = `Khóa học: ${course.title}`;
  const location = course.teacher.nationality
    ? `Học trực tiếp tại: ${course.teacher.nationality}`
    : 'Online (Google Meet/Zoom)';
  const onlineLink =
    typeof window !== 'undefined' ? window.location.href : `https://localhost:3000/course/${course.id}`;
  const description = [
    `Giảng viên: ${course.teacher.name || 'TeachMe Teacher'}`,
    course.expected_duration ? `Thời lượng khóa học: ${course.expected_duration}` : null,
    course.language ? `Ngôn ngữ: ${course.language}` : null,
    selectedTimeSlots.length > 0 ? `Thời gian có thể học: ${selectedTimeSlots.join(', ')}` : null,
    '',
    'Link khoá học:',
    onlineLink,
    '',
    'Ghi chú: Bạn có thể chỉnh lại ngày giờ, địa điểm và link phòng học trước khi lưu trên Google Calendar.',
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
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submittedTimeSlots, setSubmittedTimeSlots] = useState<string[]>([]);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  
  const [formData, setFormData] = useState({
    student_name: '',
    phone: '',
    student_location: '',
    note: '',
    available_time_slots: [] as string[],
  });

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) {
        throw new Error('Course not found');
      }
      const data = await response.json();
      setCourse(data);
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
        toast.error('Vui lòng nhập họ và tên');
        setSubmitting(false);
        return;
      }
      if (!formData.phone.trim()) {
        toast.error('Vui lòng nhập số điện thoại');
        setSubmitting(false);
        return;
      }
      if (!formData.student_location.trim()) {
        toast.error('Vui lòng nhập địa chỉ');
        setSubmitting(false);
        return;
      }

      // Clean phone number (remove spaces, dashes, etc.)
      const cleanPhone = formData.phone.replace(/\s+/g, '').replace(/[-\/]/g, '');
      
      // Validate phone format
      if (!/^[0-9]{10,11}$/.test(cleanPhone)) {
        toast.error('Số điện thoại không hợp lệ. Vui lòng nhập 10-11 chữ số');
        setSubmitting(false);
        return;
      }

      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: courseId,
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

      toast.success('Đăng ký thành công!');
      setShowSuccess(true);
      setSubmittedTimeSlots(formData.available_time_slots);
      setFormData({
        student_name: '',
        phone: '',
        student_location: '',
        note: '',
        available_time_slots: [],
      });
    } catch (error: any) {
      toast.error(error.message || 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-blue-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  const syllabusRows =
    parseSyllabus(course.syllabus) || buildDefaultSyllabus(course.title, course.category.name);

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader showBackButton={true} backHref="/" backLabel="Quay lại" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Cover */}
            {course.cover_image_url && (
              <div className="h-64 bg-gray-200 rounded-lg overflow-hidden">
                <img
                  src={course.cover_image_url}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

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
                    <h3 className="font-semibold text-lg mb-2 text-blue-900">Mục tiêu học tập</h3>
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
                    <h3 className="font-semibold text-lg mb-2 text-blue-900">Phương pháp giảng dạy</h3>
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
                    Xem nội dung khóa học
                  </button>
                </div>

                {/* Content Blocks */}
                {course.content_blocks && course.content_blocks.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-lg text-blue-900 mb-4">Nội dung chi tiết</h3>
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
                  Giảng viên
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start space-x-4">
                  {course.teacher.avatar_url ? (
                    <img
                      src={course.teacher.avatar_url}
                      alt={course.teacher.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="w-8 h-8 text-blue-600" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-semibold text-lg text-blue-900">{course.teacher.name || 'Giảng viên'}</h4>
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
                <CardTitle>Đăng ký khóa học</CardTitle>
                <CardDescription>
                  Điền thông tin để đăng ký khóa học này
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showSuccess ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">Đăng ký thành công!</h3>
                    <p className="text-blue-600 text-sm mb-4">
                      Chúng tôi sẽ liên hệ với bạn sớm nhất có thể.
                    </p>
                    <div className="space-y-3">
                      <Button onClick={() => setShowSuccess(false)} variant="outline">
                        Đăng ký khác
                      </Button>
                      <a
                        href={buildGoogleCalendarUrl(course, submittedTimeSlots)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Thêm vào Google Calendar
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="student_name" className="block text-sm font-medium text-blue-700 mb-1">
                        Họ và tên <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="student_name"
                        value={formData.student_name}
                        onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                        required
                        placeholder="Nguyễn Văn A"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-blue-700 mb-1">
                        Số điện thoại <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        placeholder="0901234567"
                      />
                    </div>

                    <div>
                      <label htmlFor="student_location" className="block text-sm font-medium text-blue-700 mb-1">
                        Địa chỉ <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="student_location"
                        value={formData.student_location}
                        onChange={(e) => setFormData({ ...formData, student_location: e.target.value })}
                        required
                        placeholder="Hà Nội"
                      />
                    </div>

                    <div>
                      <label htmlFor="note" className="block text-sm font-medium text-blue-700 mb-1">
                        Ghi chú
                      </label>
                      <textarea
                        id="note"
                        value={formData.note}
                        onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Thông tin thêm về bạn..."
                      />
                    </div>

                    <div>
                      <TimeSlotPicker
                        value={formData.available_time_slots}
                        onChange={(slots) => setFormData({ ...formData, available_time_slots: slots })}
                        label="Thời gian có thể học"
                      />
                    </div>

                    <div className="pt-4 border-t">
                      <div className="space-y-2 mb-4 text-sm text-blue-600">
                        {course.expected_duration && (
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2" />
                            Thời lượng: {course.expected_duration}
                          </div>
                        )}
                        {course.language && (
                          <div className="flex items-center">
                            <BookOpen className="w-4 h-4 mr-2" />
                            Ngôn ngữ: {course.language}
                          </div>
                        )}
                      </div>
                      <Button type="submit" className="w-full" disabled={submitting}>
                        {submitting ? 'Đang xử lý...' : 'Đăng ký ngay'}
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
                <h3 className="text-lg sm:text-xl font-semibold text-blue-900">Giáo trình chi tiết 24 buổi</h3>
                <p className="text-sm text-blue-600 mt-1">
                  Khóa học: <span className="font-medium">{course.title}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSyllabusModal(false)}
                className="rounded-md border border-blue-200 px-3 py-1.5 text-sm text-blue-700 hover:bg-blue-50 transition-colors"
              >
                Đóng
              </button>
            </div>

            <div className="overflow-auto max-h-[70vh]">
              <table className="w-full min-w-[960px] border-collapse">
                <thead className="sticky top-0 bg-blue-50 z-10">
                  <tr>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900 w-14">Buổi</th>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900">Nội dung</th>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900 w-48">Ngữ pháp</th>
                    <th className="border-b border-blue-100 px-4 py-3 text-left text-sm font-semibold text-blue-900 min-w-[280px]">Từ vựng (20 từ)</th>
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
                        <p><span className="font-medium text-blue-900">Chuyên môn:</span> {vocab.specialized || '—'}</p>
                        <p><span className="font-medium text-blue-900">Chung:</span> {vocab.general || '—'}</p>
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
