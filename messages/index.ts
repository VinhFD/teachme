import { vi } from './vi';
import { en } from './en';
import type { Locale } from '@/lib/i18n/types';

export type Messages = typeof vi;
export const messages: Record<Locale, Messages> = { vi, en: en as unknown as Messages };
export { vi, en };
