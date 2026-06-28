'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { useTranslations } from '@/contexts/locale-context';
import { Video, ExternalLink } from 'lucide-react';

interface SessionInfo {
  session_log_id: string;
  session_number: number;
  course_title: string;
  group_name: string;
  is_live: boolean;
  can_join: boolean;
  role: string;
  meeting_ended_at: string | null;
}

export default function JoinClassPage() {
  const t = useTranslations();
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionLogId = params.sessionLogId as string;
  const token = searchParams.get('token');
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);
  const leaveSent = useRef(false);

  const sendLeave = useCallback(() => {
    if (leaveSent.current) return;
    leaveSent.current = true;
    fetch('/api/meet/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_log_id: sessionLogId,
        ...(token ? { token } : {}),
      }),
      credentials: 'include',
      keepalive: true,
    }).catch(() => {});
  }, [sessionLogId, token]);

  useEffect(() => {
    (async () => {
      try {
        const q = token ? `?token=${encodeURIComponent(token)}` : '';
        const res = await fetch(`/api/meet/session/${sessionLogId}${q}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed');
        setInfo(json);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : t('lms.meeting.joinPageError'));
      }
    })();
  }, [sessionLogId, token, t]);

  useEffect(() => {
    const onLeave = () => sendLeave();
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('beforeunload', onLeave);
      sendLeave();
    };
  }, [sendLeave]);

  const handleJoin = async () => {
    setJoining(true);
    try {
      const res = await fetch('/api/meet/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_log_id: sessionLogId, token }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Join failed');
      window.open(json.meeting_url, '_blank', 'noopener,noreferrer');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t('lms.meeting.joinFailed'));
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Video className="w-6 h-6" />
              {t('lms.meeting.joinPageTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? (
              <p className="text-red-600 text-sm">{error}</p>
            ) : !info ? (
              <p className="text-gray-500">{t('common.loading')}</p>
            ) : (
              <>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">{info.course_title}</span>
                  <br />
                  {info.group_name} ·{' '}
                  {t('lms.sessions.sessionNumber', { number: info.session_number })}
                </p>
                {info.meeting_ended_at ? (
                  <p className="text-sm text-amber-800 bg-amber-50 rounded-lg p-3">
                    {t('lms.meeting.classEnded')}
                  </p>
                ) : !info.can_join ? (
                  <p className="text-sm text-gray-600 bg-gray-100 rounded-lg p-3">
                    {t('lms.meeting.waitingForTeacher')}
                  </p>
                ) : (
                  <>
                    {info.is_live && (
                      <p className="text-sm text-green-700 font-medium">
                        {t('lms.meeting.liveNow')}
                      </p>
                    )}
                    <Button
                      type="button"
                      className="w-full"
                      disabled={joining}
                      onClick={handleJoin}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {joining ? t('lms.meeting.joining') : t('lms.meeting.enterClass')}
                    </Button>
                    <p className="text-xs text-gray-500">{t('lms.meeting.joinPageHint')}</p>
                  </>
                )}
              </>
            )}
            <Link href="/" className="text-sm text-content inline-block">
              {t('common.backToHome')}
            </Link>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
