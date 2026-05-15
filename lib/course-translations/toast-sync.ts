import type { SyncCourseTranslationsResult } from './sync';

type TFunction = (key: string, params?: Record<string, string | number>) => string;

export function toastTranslationSync(
  t: TFunction,
  toastApi: { success: (msg: string) => void; error: (msg: string) => void },
  sync: SyncCourseTranslationsResult | null | undefined,
  baseSuccessKey: string
) {
  if (!sync) {
    toastApi.success(t(baseSuccessKey));
    return;
  }
  if (sync.success) {
    toastApi.success(
      t('course.form.bilingualReady', { locale: sync.targetLocale.toUpperCase() })
    );
    return;
  }
  toastApi.error(
    t('course.form.translationFailed', { error: sync.error || 'unknown' })
  );
}
