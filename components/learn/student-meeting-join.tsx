'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/contexts/locale-context';
import { Video, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface MeetingState {
  session_log_id: string;
  is_live: boolean;
  can_join: boolean;
  join_url: string;
  attendance: {
    status: string;
    joined_at: string | null;
    left_at: string | null;
    duration_seconds: number | null;
  } | null;
}

interface StudentMeetingJoinProps {
  token: string;
  sessionNumber: number;
}

export function StudentMeetingJoin({ token, sessionNumber }: StudentMeetingJoinProps) {
  const t = useTranslations();
  const [data, setData] = useState<MeetingState | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/learn/${token}/sessions/${sessionNumber}/meeting`
      );
      if (!res.ok) {
        setData(null);
        return;
      }
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token, sessionNumber]);

  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [load]);

  if (loading) return null;
  if (!data?.session_log_id) return null;

  return (
    <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Video className="w-5 h-5 text-indigo-700" />
        <h3 className="font-semibold text-gray-900 text-sm">{t('lms.meeting.studentTitle')}</h3>
        {data.is_live && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
            {t('lms.meeting.live')}
          </span>
        )}
      </div>

      {data.can_join ? (
        <Link href={data.join_url}>
          <Button type="button" className="w-full sm:w-auto">
            <ExternalLink className="w-4 h-4 mr-2" />
            {t('lms.meeting.enterClass')}
          </Button>
        </Link>
      ) : data.is_live ? null : (
        <p className="text-xs text-gray-600">{t('lms.meeting.waitingForTeacher')}</p>
      )}

      {data.attendance?.joined_at && (
        <p className="text-xs text-gray-600">
          {t('lms.meeting.yourJoin')}:{' '}
          {new Date(data.attendance.joined_at).toLocaleString('vi-VN')}
          {data.attendance.duration_seconds != null &&
            data.attendance.duration_seconds > 0 &&
            ` · ${Math.floor(data.attendance.duration_seconds / 60)} ${t('lms.meeting.minutes')}`}
        </p>
      )}
    </div>
  );
}
