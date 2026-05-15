import type { Locale } from './types';

export function translate(
  messages: Record<string, unknown>,
  key: string,
  params?: Record<string, string | number>
): string {
  const keys = key.split('.');
  let cur: unknown = messages;
  for (const k of keys) {
    if (cur && typeof cur === 'object' && k in (cur as object)) {
      cur = (cur as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }
  if (typeof cur !== 'string') return key;
  let result = cur;
  if (params) {
    for (const [pk, pv] of Object.entries(params)) {
      result = result.replace(new RegExp(`\\{${pk}\\}`, 'g'), String(pv));
    }
  }
  return result;
}

export function getLocaleMessages(locale: Locale) {
  // Dynamic require avoided — imported in context
  return locale;
}
