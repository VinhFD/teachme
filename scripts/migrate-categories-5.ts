/**
 * Migrate DB to 5 top-level categories (no subcategories).
 * Run: npm run db:migrate-categories
 */
import { PrismaClient } from '@prisma/client';
import {
  LEGACY_CATEGORY_SLUG_MAP,
  PARENT_CATEGORY_I18N,
} from '../prisma/data/i18n-labels';

const prisma = new PrismaClient();

const TARGET_SLUGS = new Set(PARENT_CATEGORY_I18N.map((c) => c.slug));

function resolveTargetSlug(categorySlug: string, parentSlug: string | null): string {
  if (TARGET_SLUGS.has(categorySlug)) return categorySlug;
  if (LEGACY_CATEGORY_SLUG_MAP[categorySlug]) return LEGACY_CATEGORY_SLUG_MAP[categorySlug];
  if (parentSlug && LEGACY_CATEGORY_SLUG_MAP[parentSlug]) {
    return LEGACY_CATEGORY_SLUG_MAP[parentSlug];
  }
  if (parentSlug && TARGET_SLUGS.has(parentSlug)) return parentSlug;
  return 'ky-nang-song';
}

async function main() {
  console.log('📂 Migrating to 5 categories...');

  const idBySlug = new Map<string, string>();

  for (const cat of PARENT_CATEGORY_I18N) {
    const existing =
      (await prisma.category.findUnique({ where: { slug: cat.slug } })) ||
      (cat.slug === 'my-thuat-sang-tao'
        ? await prisma.category.findUnique({ where: { slug: 'nghe-thuat-sang-tao' } })
        : null);

    let record;
    if (existing) {
      record = await prisma.category.update({
        where: { id: existing.id },
        data: {
          slug: cat.slug,
          icon: cat.icon,
          name: cat.en.name,
          description: cat.en.description,
          parent_id: null,
          is_active: true,
          source_locale: 'en',
        },
      });
    } else {
      record = await prisma.category.create({
        data: {
          slug: cat.slug,
          icon: cat.icon,
          name: cat.en.name,
          description: cat.en.description,
          is_active: true,
          source_locale: 'en',
        },
      });
    }

    idBySlug.set(cat.slug, record.id);

    await prisma.categoryTranslation.upsert({
      where: {
        category_id_locale: { category_id: record.id, locale: 'vi' },
      },
      create: {
        category_id: record.id,
        locale: 'vi',
        name: cat.vi.name,
        description: cat.vi.description,
        auto_generated: false,
      },
      update: {
        name: cat.vi.name,
        description: cat.vi.description,
        auto_generated: false,
      },
    });

    console.log(`✅ ${cat.vi.name} (${cat.slug})`);
  }

  const allCategories = await prisma.category.findMany({
    include: { parent: { select: { slug: true } } },
  });

  const courses = await prisma.course.findMany({
    select: { id: true, title: true, category_id: true },
  });

  let moved = 0;
  for (const course of courses) {
    const cat = allCategories.find((c) => c.id === course.category_id);
    if (!cat) continue;

    const targetSlug = resolveTargetSlug(cat.slug, cat.parent?.slug ?? null);
    const targetId = idBySlug.get(targetSlug);
    if (!targetId || targetId === course.category_id) continue;

    await prisma.course.update({
      where: { id: course.id },
      data: { category_id: targetId },
    });
    moved++;
    console.log(`  ↪ ${course.title} → ${targetSlug}`);
  }

  const obsoleteIds = allCategories
    .filter((c) => !idBySlug.has(c.slug) || c.parent_id !== null)
    .map((c) => c.id);

  if (obsoleteIds.length > 0) {
    await prisma.categoryTranslation.deleteMany({
      where: { category_id: { in: obsoleteIds } },
    });
    await prisma.category.deleteMany({
      where: { id: { in: obsoleteIds } },
    });
    console.log(`🗑️  Removed ${obsoleteIds.length} old/sub categories`);
  }

  console.log(`\n🎉 Done. Reassigned ${moved} course(s). Active categories:`);
  const remaining = await prisma.category.findMany({
    where: { parent_id: null },
    include: { translations: true, _count: { select: { courses: true } } },
    orderBy: { name: 'asc' },
  });
  remaining.forEach((c) => {
    const vi = c.translations.find((t) => t.locale === 'vi');
    console.log(`   - ${vi?.name || c.name}: ${c._count.courses} khóa`);
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
