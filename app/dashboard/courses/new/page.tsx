'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { RichContentEditor } from '@/components/shared/rich-content-editor';
import { RichContentBlock } from '@/shared/types';
import { toastTranslationSync } from '@/lib/course-translations/toast-sync';
import { useLocale, useTranslations } from '@/contexts/locale-context';
import {
  SyllabusRow,
  buildDefaultSyllabus,
  DEFAULT_SESSION_COUNT,
  normalizeSessionCount,
  resizeSyllabusRows,
  stringifySyllabus,
} from '@/shared/syllabus';

interface ChildCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  children?: ChildCategory[];
}

export default function NewCoursePage() {
  const t = useTranslations();
  const { locale } = useLocale();

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    category_id: '',
    language: '',
    cover_image_url: '',
    learning_outcomes: '',
    teaching_method: '',
    expected_duration: '',
    session_count: DEFAULT_SESSION_COUNT,
    is_published: false,
  });
  const [courseOverviewBlocks, setCourseOverviewBlocks] = useState<RichContentBlock[]>([]);
  const [contentBlocks, setContentBlocks] = useState<RichContentBlock[]>([]);
  const [syllabusRows, setSyllabusRows] = useState<SyllabusRow[]>(
    buildDefaultSyllabus('', '', DEFAULT_SESSION_COUNT)
  );

  useEffect(() => {
    fetchCategories();
  }, [locale]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`/api/categories?locale=${locale}`);
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/dashboard/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          course_overview: courseOverviewBlocks.length > 0 ? JSON.stringify(courseOverviewBlocks) : null,
          session_count: normalizeSessionCount(formData.session_count),
          syllabus: stringifySyllabus(syllabusRows, formData.session_count),
          content_blocks: contentBlocks,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create course');
      }

      if (formData.is_published) {
        toastTranslationSync(t, toast, data.translation_sync, 'course.form.createSuccess');
      } else {
        toast.success(t('course.form.createSuccess'));
      }
      router.push('/dashboard/courses');
    } catch (error: any) {
      toast.error(error.message || t('course.form.createFailed'));
    } finally {
      setLoading(false);
    }
  };

  const selectedCategoryName = (() => {
    for (const parent of categories) {
      const child = parent.children?.find((c) => c.id === formData.category_id);
      if (child) return child.name;
      if (parent.id === formData.category_id) return parent.name;
    }
    return '';
  })();

  const sessionCount = normalizeSessionCount(formData.session_count);

  const handleSessionCountChange = (value: string) => {
    const count = normalizeSessionCount(value);
    setFormData((prev) => ({ ...prev, session_count: count }));
    setSyllabusRows((prev) => resizeSyllabusRows(prev, count, formData.title, selectedCategoryName));
  };

  const regenerateSyllabus = () => {
    setSyllabusRows(buildDefaultSyllabus(formData.title, selectedCategoryName, sessionCount));
  };

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center text-blue-700 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('common.back')}
        </Link>
        <h1 className="text-3xl font-bold text-blue-900">{t('course.form.createTitle')}</h1>
        <p className="text-content mt-1">{t('course.form.createSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>{t('course.form.basicInfo')}</CardTitle>
                <CardDescription>{t('course.form.createSubtitle')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-blue-700 mb-1">
                    {t('course.dashboard.tableTitle')} <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    placeholder={t('course.form.titlePlaceholder')}
                  />
                </div>

                <div>
                  <label htmlFor="category_id" className="block text-sm font-medium text-blue-700 mb-1">
                    {t('course.dashboard.tableCategory')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category_id"
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('course.form.selectCategory')}</option>
                    {categories.map((parentCategory) => (
                      parentCategory.children && parentCategory.children.length > 0 ? (
                        <optgroup key={parentCategory.id} label={`${parentCategory.icon || ''} ${parentCategory.name}`}>
                          {parentCategory.children.map((childCategory) => (
                            <option key={childCategory.id} value={childCategory.id}>
                              {childCategory.icon || ''} {childCategory.name}
                            </option>
                          ))}
                        </optgroup>
                      ) : (
                        <option key={parentCategory.id} value={parentCategory.id}>
                          {parentCategory.icon || ''} {parentCategory.name}
                        </option>
                      )
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="language" className="block text-sm font-medium text-blue-700 mb-1">
                      {t('common.language')}
                    </label>
                    <Input
                      id="language"
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      placeholder={t('course.form.languagePlaceholder')}
                    />
                  </div>

                  <div>
                    <label htmlFor="expected_duration" className="block text-sm font-medium text-blue-700 mb-1">
                      {t('common.duration')}
                    </label>
                    <Input
                      id="expected_duration"
                      value={formData.expected_duration}
                      onChange={(e) => setFormData({ ...formData, expected_duration: e.target.value })}
                      placeholder={t('course.form.durationPlaceholder')}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="session_count" className="block text-sm font-medium text-blue-700 mb-1">
                    {t('common.sessionCol')} <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="session_count"
                    type="number"
                    min={1}
                    max={96}
                    value={formData.session_count}
                    onChange={(e) => handleSessionCountChange(e.target.value)}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {t('course.form.sessionCountHint', { count: sessionCount })}
                  </p>
                </div>

                <div>
                  <label htmlFor="cover_image_url" className="block text-sm font-medium text-blue-700 mb-1">
                    {t('course.form.coverImageUrl')}
                  </label>
                  <Input
                    id="cover_image_url"
                    type="url"
                    value={formData.cover_image_url}
                    onChange={(e) => setFormData({ ...formData, cover_image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Course Overview */}
            <Card>
              <CardHeader>
                <CardTitle>{t('course.form.courseIntro')}</CardTitle>
                <CardDescription>{t('richContent.emptyDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <RichContentEditor
                  value={courseOverviewBlocks}
                  onChange={setCourseOverviewBlocks}
                  label={t('course.form.courseIntro')}
                />
              </CardContent>
            </Card>

            {/* Learning Outcomes */}
            <Card>
              <CardHeader>
                <CardTitle>{t('course.form.learningOutcomes')}</CardTitle>
                <CardDescription>{t('course.form.learningOutcomes')}</CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  value={formData.learning_outcomes}
                  onChange={(e) => setFormData({ ...formData, learning_outcomes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder={t('course.form.learningOutcomesPlaceholder')}
                />
              </CardContent>
            </Card>

            {/* Teaching Method */}
            <Card>
              <CardHeader>
                <CardTitle>{t('course.form.teachingMethod')}</CardTitle>
                <CardDescription>{t('course.form.teachingMethod')}</CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  value={formData.teaching_method}
                  onChange={(e) => setFormData({ ...formData, teaching_method: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder={t('course.form.teachingMethodPlaceholder')}
                />
              </CardContent>
            </Card>

            {/* Content Blocks */}
            <Card>
              <CardHeader>
                <CardTitle>{t('course.form.detailedContent')}</CardTitle>
                <CardDescription>{t('richContent.emptyDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <RichContentEditor
                  value={contentBlocks}
                  onChange={setContentBlocks}
                  label={t('course.form.courseContentLabel')}
                />
              </CardContent>
            </Card>

            {/* Syllabus */}
            <Card>
              <CardHeader>
                <CardTitle>{t('course.form.syllabusTitle', { count: sessionCount })}</CardTitle>
                <CardDescription>{t('common.vocabulary20')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Button type="button" variant="outline" onClick={regenerateSyllabus}>
                    {t('course.form.regenerateSyllabus')}
                  </Button>
                </div>
                <div className="overflow-auto">
                  <table className="w-full min-w-[960px] border-collapse">
                    <thead>
                      <tr>
                        <th className="border-b border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-700 w-14">{t('common.sessionCol')}</th>
                        <th className="border-b border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-700">{t('common.content')}</th>
                        <th className="border-b border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-700 w-48">{t('common.grammarCol')}</th>
                        <th className="border-b border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-700 min-w-[280px]">{t('common.vocabulary20')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {syllabusRows.map((row, index) => (
                        <tr key={row.buoi}>
                          <td className="border-b border-gray-100 px-3 py-2 align-top text-sm">{row.buoi}</td>
                          <td className="border-b border-gray-100 px-3 py-2">
                            <textarea
                              value={row.noiDung}
                              onChange={(e) =>
                                setSyllabusRows((prev) =>
                                  prev.map((item, i) => (i === index ? { ...item, noiDung: e.target.value } : item))
                                )
                              }
                              className="w-full min-h-[72px] px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder={t('course.form.sessionContentPlaceholder')}
                            />
                          </td>
                          <td className="border-b border-gray-100 px-3 py-2">
                            <Input
                              value={row.nguPhap}
                              onChange={(e) =>
                                setSyllabusRows((prev) =>
                                  prev.map((item, i) => (i === index ? { ...item, nguPhap: e.target.value } : item))
                                )
                              }
                              placeholder={t('course.form.grammarPlaceholder')}
                            />
                          </td>
                          <td className="border-b border-gray-100 px-3 py-2">
                            <textarea
                              value={row.tuVung}
                              onChange={(e) =>
                                setSyllabusRows((prev) =>
                                  prev.map((item, i) => (i === index ? { ...item, tuVung: e.target.value } : item))
                                )
                              }
                              className="w-full min-h-[96px] px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder={t('course.form.vocabPlaceholder')}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>{t('course.form.settings')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_published"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="w-4 h-4 text-content border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="is_published" className="text-sm font-medium text-blue-700">
                    {t('course.form.publishNow')}
                  </label>
                </div>
                <p className="text-xs text-content-muted">
                  {t('course.form.draftHint')}
                </p>
                {formData.is_published && (
                  <p className="text-xs text-green-700">{t('course.form.bilingualHint')}</p>
                )}

                <div className="pt-4 border-t space-y-2">
                  <Button type="submit" className="w-full" disabled={loading}>
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? t('common.saving') : t('course.form.saveCourse')}
                  </Button>
                  <Link href="/dashboard/courses">
                    <Button type="button" variant="outline" className="w-full">
                      {t('common.cancel')}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
