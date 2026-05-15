'use client';

import { useLocale } from '@/contexts/locale-context';
import { locales, type Locale } from '@/lib/i18n/types';

const labels: Record<Locale, string> = {
  vi: 'VI',
  en: 'EN',
};

export function LocaleSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale } = useLocale();

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
      className={`text-sm border border-gray-300 rounded-md px-2 py-1 bg-white text-gray-800 ${className}`}
      aria-label="Language"
    >
      {locales.map((l) => (
        <option key={l} value={l}>
          {labels[l]}
        </option>
      ))}
    </select>
  );
}
