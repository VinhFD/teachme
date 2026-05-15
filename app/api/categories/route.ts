import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Get parent categories (parent_id is null)
    const parentCategories = await prisma.category.findMany({
      where: {
        is_active: true,
        parent_id: null,
      },
      include: {
        children: {
          where: {
            is_active: true,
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

    // Get course counts for all child categories only (courses are assigned to child categories, not parent)
    const allChildCategoryIds = parentCategories.flatMap(p => p.children.map(c => c.id)).filter(Boolean);

    let courseCounts: any[] = [];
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

    // Create a map of category_id -> count
    const countMap = new Map(
      courseCounts.map(item => [item.category_id, item._count.id])
    );

    // Map to include course count and children
    // Only show categories and subcategories that have courses
    const categoriesWithChildren = parentCategories
      .map((parent) => {
        // Only include children that have courses
        const children = parent.children
          .map((child) => ({
            id: child.id,
            name: child.name,
            slug: child.slug,
            icon: child.icon,
            description: child.description,
            courseCount: countMap.get(child.id) || 0,
          }))
          .filter((child) => child.courseCount > 0) // Only show children with courses
          .sort((a, b) => {
            // Sort "Khác" to the end
            if (a.name === 'Khác' && b.name !== 'Khác') return 1;
            if (a.name !== 'Khác' && b.name === 'Khác') return -1;
            return a.name.localeCompare(b.name, 'vi');
          });

        // Only include parent if it has children with courses
        if (children.length === 0) {
          return null;
        }

        // Calculate parent count as sum of all children counts
        const parentCourseCount = children.reduce((sum, child) => sum + child.courseCount, 0);

        return {
          id: parent.id,
          name: parent.name,
          slug: parent.slug,
          icon: parent.icon,
          description: parent.description,
          courseCount: parentCourseCount,
          children,
        };
      })
      .filter(Boolean) // Remove null entries
      .sort((a, b) => {
        // Sort parent "Khác" to the end
        if (a.name === 'Khác' && b.name !== 'Khác') return 1;
        if (a.name !== 'Khác' && b.name === 'Khác') return -1;
        return a.name.localeCompare(b.name, 'vi');
      });

    return NextResponse.json(categoriesWithChildren);
  } catch (error: any) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
