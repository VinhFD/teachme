import { NextRequest, NextResponse } from 'next/server';
import {
  applyCategoryTreeLocale,
  isOtherCategorySlug,
} from '@/lib/category-translations/apply-locale';
import { parseLocaleParam } from '@/lib/course-translations/apply-locale';
import { defaultLocale } from '@/lib/i18n/types';
import { prisma } from '@/lib/prisma';
import { PARENT_CATEGORY_I18N } from '@/prisma/data/i18n-labels';

const CATEGORY_ORDER = new Map(
  PARENT_CATEGORY_I18N.map((cat, index) => [cat.slug, index] as const)
);

function sortByDisplayOrder<T extends { slug: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const ai = CATEGORY_ORDER.get(a.slug) ?? 999;
    const bi = CATEGORY_ORDER.get(b.slug) ?? 999;
    if (ai !== bi) return ai - bi;
    return a.slug.localeCompare(b.slug);
  });
}

export async function GET(request: NextRequest) {
  try {
    const locale =
      parseLocaleParam(request.nextUrl.searchParams.get('locale')) ?? defaultLocale;

    const parentCategories = await prisma.category.findMany({
      where: {
        is_active: true,
        parent_id: null,
      },
      include: {
        translations: true,
        children: {
          where: {
            is_active: true,
          },
          include: {
            translations: true,
          },
          orderBy: {
            name: 'asc',
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    const allCategoryIds = parentCategories.flatMap((p) => [
      p.id,
      ...p.children.map((c) => c.id),
    ]);

    const courseCounts =
      allCategoryIds.length === 0
        ? []
        : await prisma.course.groupBy({
            by: ['category_id'],
            where: {
              category_id: { in: allCategoryIds },
              is_published: true,
            },
            _count: {
              id: true,
            },
          });

    const countMap = new Map(
      courseCounts.map((item) => [item.category_id, item._count.id])
    );

    const categoriesWithChildren = parentCategories
      .map((parent) => {
        const directCount = countMap.get(parent.id) || 0;
        const children = parent.children
          .map((child) => ({
            id: child.id,
            name: child.name,
            slug: child.slug,
            icon: child.icon,
            description: child.description,
            source_locale: child.source_locale,
            translations: child.translations,
            courseCount: countMap.get(child.id) || 0,
          }))
          .filter((child) => child.courseCount > 0)
          .sort((a, b) => {
            if (isOtherCategorySlug(a.slug) && !isOtherCategorySlug(b.slug)) return 1;
            if (!isOtherCategorySlug(a.slug) && isOtherCategorySlug(b.slug)) return -1;
            return a.name.localeCompare(b.name, locale === 'vi' ? 'vi' : 'en');
          });

        const parentCourseCount =
          directCount + children.reduce((sum, child) => sum + child.courseCount, 0);

        return {
          id: parent.id,
          name: parent.name,
          slug: parent.slug,
          icon: parent.icon,
          description: parent.description,
          source_locale: parent.source_locale,
          translations: parent.translations,
          courseCount: parentCourseCount,
          children,
        };
      });

    const sorted = sortByDisplayOrder(categoriesWithChildren);

    return NextResponse.json(applyCategoryTreeLocale(sorted, locale));
  } catch (error: unknown) {
    console.error('Get categories error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch categories';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
