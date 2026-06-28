'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { BookOpen, User, Clock, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { CourseCover } from '@/components/shared/course-cover';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { buildDefaultSyllabus, parseSyllabus } from '@/shared/syllabus';
import { useLocale, useTranslations } from '@/contexts/locale-context';

interface Course {
  id: string;
  title: string;
  syllabus?: string;
  language?: string;
  cover_image_url?: string;
  course_overview?: string;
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
  };
}

interface ChildCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  courseCount?: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  children?: ChildCategory[];
}

function HomeContent() {
  const t = useTranslations();
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const categoryIdFromUrl = searchParams.get('categoryId');

  // Set page title
  useEffect(() => {
    document.title = t('course.home.pageTitle');
  }, [t]);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(`/api/categories?locale=${locale}`);
      if (!response.ok) return;
      const data = await response.json();
      const allChildCategories: Category[] = [];
      data.forEach((parent: { id: string; name: string; slug: string; icon?: string; children?: ChildCategory[] }) => {
        if (parent.children && parent.children.length > 0) {
          parent.children.forEach((child) => {
            if (child.courseCount && child.courseCount > 0) {
              allChildCategories.push({
                id: child.id,
                name: child.name,
                slug: child.slug,
                icon: child.icon,
              });
            }
          });
        } else {
          allChildCategories.push({
            id: parent.id,
            name: parent.name,
            slug: parent.slug,
            icon: parent.icon,
          });
        }
      });
      setCategories(allChildCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  }, [locale]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    setSelectedCategory(categoryIdFromUrl || null);

    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const base = categoryIdFromUrl
          ? `/api/courses?categoryId=${categoryIdFromUrl}&published=true`
          : '/api/courses?published=true';
        const url = `${base}&locale=${locale}`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }
        const data = await response.json();
        if (!cancelled) {
          setCourses(data || []);
        }
      } catch (error) {
        if (!cancelled && (error as Error).name !== 'AbortError') {
          console.error('Error fetching courses:', error);
          setCourses([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [categoryIdFromUrl, locale]);

  const pushCategoryFilter = (categoryId: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId) {
      params.set('categoryId', categoryId);
    } else {
      params.delete('categoryId');
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const filteredCourses = courses.filter((course) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      course.title.toLowerCase().includes(query) ||
      course.course_overview?.toLowerCase().includes(query) ||
      course.category.name.toLowerCase().includes(query) ||
      course.teacher.name?.toLowerCase().includes(query)
    );
  });

  return (
    <main className="min-h-screen bg-gray-50 surface-light text-content">
      <PublicHeader />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-500 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">{t('course.home.heroTitle')}</h2>
          <p className="text-xl text-blue-100 mb-8">{t('course.home.heroSubtitle')}</p>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-content-subtle w-5 h-5" />
            <Input
              type="text"
              placeholder={t('course.home.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => pushCategoryFilter(null)}
            >
              {t('common.all')}
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => pushCategoryFilter(category.id)}
              >
                {category.icon && <span className="mr-1">{category.icon}</span>}
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-content">{t('common.loading')}</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-content-subtle mx-auto mb-4" />
            <p className="text-content text-lg">{t('course.home.emptyTitle')}</p>
            <p className="text-content-muted text-sm mt-2">
              {searchQuery ? t('common.tryDifferentSearch') : t('common.comeBackLater')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <Card key={course.id} className="relative hover:shadow-lg transition-shadow overflow-hidden cursor-pointer">
                <Link
                  href={`/course/${course.id}`}
                  className="absolute inset-0 z-0"
                  aria-label={course.title}
                />
                <div className="relative z-10 pointer-events-none">
                <CourseCover
                  title={course.title}
                  coverImageUrl={course.cover_image_url}
                  categoryIcon={course.category.icon}
                  variant="card"
                />
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-blue-800 bg-blue-50 px-2 py-1 rounded">
                      {course.category.icon} {course.category.name}
                    </span>
                  </div>
                  <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {(() => {
                      if (!course.course_overview) return t('common.qualityCourseFallback');
                      try {
                        const overviewBlocks = JSON.parse(course.course_overview);
                        if (Array.isArray(overviewBlocks) && overviewBlocks.length > 0) {
                          // Get first text block for preview
                          const firstTextBlock = overviewBlocks.find((b: any) => b.type === 'text');
                          if (firstTextBlock && firstTextBlock.content) {
                            return firstTextBlock.content.substring(0, 100) + (firstTextBlock.content.length > 100 ? '...' : '');
                          }
                        }
                      } catch {
                        // If not JSON, treat as plain text
                        return course.course_overview;
                      }
                      return t('common.qualityCourseFallback');
                    })()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Link
                      href={`/teacher/${course.teacher.id}`}
                      className="flex items-center gap-2 text-sm text-blue-700 hover:text-blue-800 w-fit group pointer-events-auto"
                    >
                      {course.teacher.avatar_url ? (
                        <img
                          src={course.teacher.avatar_url}
                          alt={course.teacher.name}
                          className="w-8 h-8 rounded-full object-cover group-hover:opacity-90 transition-opacity"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                          <User className="w-4 h-4 text-content" />
                        </div>
                      )}
                      <span className="group-hover:underline">
                        {course.teacher.name || t('common.defaultTeacherName')}
                      </span>
                    </Link>
                    {course.expected_duration && (
                      <div className="flex items-center text-sm text-content">
                        <Clock className="w-4 h-4 mr-2" />
                        {course.expected_duration}
                      </div>
                    )}
                    {course.language && (
                      <div className="text-sm text-content">
                        {t('common.languageLabel', { language: course.language })}
                      </div>
                    )}
                  </div>
                </CardContent>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
          <span className="text-slate-500">Loading…</span>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
