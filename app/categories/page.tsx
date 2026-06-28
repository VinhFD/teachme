'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { BookOpen, ArrowLeft } from 'lucide-react';
import { useLocale, useTranslations } from '@/contexts/locale-context';

interface ChildCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  courseCount?: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  courseCount?: number;
  children?: ChildCategory[];
}

export default function CategoriesPage() {
  const t = useTranslations();
  const { locale } = useLocale();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, [locale]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/categories?locale=${locale}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch categories');
      }
      const data = await response.json();
      console.log('Categories data:', data);
      setCategories(data || []);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader showBackButton={true} backHref="/" backLabel={t('nav.public.backToHome')} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-blue-700 hover:text-blue-800">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>{t('nav.public.backToHome')}</span>
          </Link>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">{t('pages.categories.title')}</h1>
          <p className="text-content">{t('pages.categories.subtitle')}</p>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-content">{t('common.loading')}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-content-subtle mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">{t('pages.categories.emptyTitle')}</h3>
            <p className="text-content">{t('pages.categories.emptyDescription')}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {categories.map((parentCategory) => (
              <Card key={parentCategory.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3 flex-1">
                      {parentCategory.icon && (
                        <span className="text-4xl">{parentCategory.icon}</span>
                      )}
                      <div>
                        <CardTitle className="text-2xl text-blue-900 mb-1">
                          {parentCategory.name}
                        </CardTitle>
                        {parentCategory.description && (
                          <CardDescription className="text-content">
                            {parentCategory.description}
                          </CardDescription>
                        )}
                      </div>
                    </div>
                    <div className="ml-4">
                      <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded">
                        {parentCategory.courseCount || 0}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {parentCategory.children && parentCategory.children.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {parentCategory.children.map((childCategory) => (
                        <Link
                          key={childCategory.id}
                          href={`/?categoryId=${childCategory.id}`}
                          className="block"
                        >
                          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer border-blue-200 hover:border-blue-400">
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-2 flex-1">
                                  {childCategory.icon && (
                                    <span className="text-2xl">{childCategory.icon}</span>
                                  )}
                                  <CardTitle className="text-lg text-blue-900">
                                    {childCategory.name}
                                  </CardTitle>
                                </div>
                                <div className="ml-2">
                                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded">
                                    {childCategory.courseCount || 0}
                                  </span>
                                </div>
                              </div>
                            </CardHeader>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  ) : parentCategory.courseCount && parentCategory.courseCount > 0 ? (
                    <Link href={`/?categoryId=${parentCategory.id}`}>
                      <Button variant="outline" size="sm">
                        {t('pages.categories.viewCourses', { count: parentCategory.courseCount })}
                      </Button>
                    </Link>
                  ) : (
                    <p className="text-content-muted text-sm">
                      {t('pages.categories.noCoursesYet')}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
