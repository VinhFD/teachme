import { NextRequest, NextResponse } from 'next/server';
import {
  applyCategoryTreeLocale,
  isOtherCategorySlug,
} from '@/lib/category-translations/apply-locale';
import { parseLocaleParam } from '@/lib/course-translations/apply-locale';
import { defaultLocale } from '@/lib/i18n/types';
import { prisma } from '@/lib/prisma';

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

    const allChildCategoryIds = parentCategories
      .flatMap((p) => p.children.map((c) => c.id))
      .filter(Boolean);

    let courseCounts: { category_id: string; _count: { id: number } }[] = [];
    if (allChildCategoryIds.length > 0) {
      courseCounts = await prisma.course.groupBy({
        by: ['category_id'],
        where: {
          category_id: { in: allChildCategoryIds },
          is_published: true,
        },
        _count: {
          id: true,
        },
      });
    }

    const countMap = new Map(
      courseCounts.map((item) => [item.category_id, item._count.id])
    );

    const categoriesWithChildren = parentCategories
      .map((parent) => {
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

        if (children.length === 0) {
          return null;
        }

        const parentCourseCount = children.reduce((sum, child) => sum + child.courseCount, 0);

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
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => {
        if (isOtherCategorySlug(a.slug) && !isOtherCategorySlug(b.slug)) return 1;
        if (!isOtherCategorySlug(a.slug) && isOtherCategorySlug(b.slug)) return -1;
        return a.name.localeCompare(b.name, locale === 'vi' ? 'vi' : 'en');
      });

    return NextResponse.json(applyCategoryTreeLocale(categoriesWithChildren, locale));
  } catch (error: unknown) {
    console.error('Get categories error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch categories';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
