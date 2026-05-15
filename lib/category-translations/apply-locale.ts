import type { Locale } from '@/lib/i18n/types';

export type CategoryTranslationRow = {
  locale: string;
  name: string;
  description: string | null;
};

export type CategoryWithTranslations = {
  source_locale?: string | null;
  name: string;
  description?: string | null;
  slug: string;
  translations?: CategoryTranslationRow[];
  children?: CategoryWithTranslations[];
  [key: string]: unknown;
};

export function applyCategoryLocale<T extends CategoryWithTranslations>(
  category: T,
  locale: Locale
): T {
  const source = (category.source_locale === 'en' ? 'en' : 'vi') as Locale;
  if (locale === source) return category;

  const tr = category.translations?.find((t) => t.locale === locale);
  if (!tr) return category;

  return {
    ...category,
    name: tr.name || category.name,
    description: tr.description ?? category.description,
  };
}

export function applyCategoryTreeLocale<T extends CategoryWithTranslations>(
  categories: T[],
  locale: Locale
): T[] {
  return categories.map((parent) => {
    const withParent = applyCategoryLocale(parent, locale);
    if (!parent.children?.length) return withParent;
    return {
      ...withParent,
      children: parent.children.map((child) => applyCategoryLocale(child, locale)),
    };
  });
}

/** Slug-based sort: "Other" categories last (works in any locale). */
export function isOtherCategorySlug(slug: string): boolean {
  return slug === 'khac' || slug.endsWith('-khac') || slug === 'khac-khac';
}
