'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from '@/contexts/locale-context';

/** Giữ URL cũ — chuyển tới trang quản lý buổi học */
export default function StudyGroupLmsRedirectPage({ params }: { params: { groupId: string } }) {
  const t = useTranslations();
  const router = useRouter();

  useEffect(() => {
    router.replace(`/dashboard/classes/${params.groupId}/sessions`);
  }, [router, params.groupId]);

  return <p className="text-gray-500">{t('lms.sessions.redirecting')}</p>;
}
