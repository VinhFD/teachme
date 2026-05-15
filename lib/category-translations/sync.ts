import { prisma } from '@/lib/prisma';
import type { Locale } from '@/lib/i18n/types';
import { locales } from '@/lib/i18n/types';
import { translateText } from '@/lib/translation/translate-text';

function resolveSourceLocale(raw: string | null | undefined): Locale {
  if (raw && locales.includes(raw as Locale)) return raw as Locale;
  return 'vi';
}

function targetLocale(source: Locale): Locale {
  return source === 'vi' ? 'en' : 'vi';
}

export type SyncCategoryTranslationResult = {
  categoryId: string;
  slug: string;
  sourceLocale: Locale;
  targetLocale: Locale;
  success: boolean;
  error?: string;
};

export async function syncCategoryTranslation(
  categoryId: string
): Promise<SyncCategoryTranslationResult> {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    return {
      categoryId,
      slug: '',
      sourceLocale: 'vi',
      targetLocale: 'en',
      success: false,
      error: 'Category not found',
    };
  }

  const source = resolveSourceLocale(category.source_locale);
  const target = targetLocale(source);

  try {
    const [name, description] = await Promise.all([
      translateText(category.name, source, target),
      category.description
        ? translateText(category.description, source, target)
        : Promise.resolve(null),
    ]);

    await prisma.categoryTranslation.upsert({
      where: {
        category_id_locale: { category_id: categoryId, locale: target },
      },
      create: {
        category_id: categoryId,
        locale: target,
        name,
        description,
        auto_generated: true,
      },
      update: {
        name,
        description,
        auto_generated: true,
      },
    });

    return {
      categoryId,
      slug: category.slug,
      sourceLocale: source,
      targetLocale: target,
      success: true,
    };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Translation failed';
    return {
      categoryId,
      slug: category.slug,
      sourceLocale: source,
      targetLocale: target,
      success: false,
      error: message,
    };
  }
}

export async function syncAllCategoryTranslations(): Promise<{
  total: number;
  succeeded: number;
  failed: number;
  errors: Array<{ slug: string; error: string }>;
}> {
  const categories = await prisma.category.findMany({
    where: { is_active: true },
    orderBy: { slug: 'asc' },
  });

  let succeeded = 0;
  let failed = 0;
  const errors: Array<{ slug: string; error: string }> = [];

  for (const cat of categories) {
    const result = await syncCategoryTranslation(cat.id);
    if (result.success) {
      succeeded += 1;
    } else {
      failed += 1;
      errors.push({ slug: result.slug, error: result.error || 'unknown' });
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  return { total: categories.length, succeeded, failed, errors };
}
