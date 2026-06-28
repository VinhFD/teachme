'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDuration } from '@/lib/meeting';
import toast from 'react-hot-toast';
import {
  Copy,
  ExternalLink,
  Link2,
  Play,
  Square,
  Video,
  Wand2,
} from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

interface AttendanceJoinRow {
  registration_id: string;
  student_name: string;
  status: string;
  joined_at: string | null;
  left_at: string | null;
  duration_seconds: number | null;
  auto_tracked: boolean;
}

interface StudentJoinLink {
  registration_id: string;
  student_name: string;
  join_url: string | null;
}

interface MeetingData {
  session_log_id: string;
  meeting_url: string | null;
  meeting_provider: string | null;
  meeting_started_at: string | null;
  meeting_ended_at: string | null;
  meeting_min_present_minutes: number;
  teacher_join_url: string;
  teacher_name: string;
  teacher_joined_at: string | null;
  teacher_left_at: string | null;
  teacher_duration_seconds: number | null;
  student_join_links: StudentJoinLink[];
  attendances: AttendanceJoinRow[];
}

interface SessionMeetingPanelProps {
  groupId: string;
  sessionNumber: number;
  onUpdated?: () => void;
}

export function SessionMeetingPanel({
  groupId,
  sessionNumber,
  onUpdated,
}: SessionMeetingPanelProps) {
  const t = useTranslations();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [meetingUrl, setMeetingUrl] = useState('');
  const [data, setData] = useState<MeetingData | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${sessionNumber}/meeting`
      );
      if (!res.ok) throw new Error('load');
      const json = await res.json();
      setData(json);
      setMeetingUrl(json.meeting_url || '');
    } catch {
      toast.error(t('lms.meeting.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [groupId, sessionNumber, t]);

  useEffect(() => {
    load();
  }, [load]);

  const patch = async (payload: Record<string, unknown>) => {
    setSaving(true);
    try {
      const res = await fetch(
        `/api/dashboard/study-groups/${groupId}/sessions/${sessionNumber}/meeting`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'failed');
      }
      await load();
      onUpdated?.();
      return true;
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('lms.meeting.saveFailed'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('lms.meeting.copied'));
    } catch {
      toast.error(t('lms.meeting.copyFailed'));
    }
  };

  const isLive = Boolean(data?.meeting_started_at && !data?.meeting_ended_at);
  const hasEnded = Boolean(data?.meeting_ended_at);

  if (loading) {
    return <p className="text-sm text-gray-500">{t('lms.meeting.loading')}</p>;
  }

  return (
    <section className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Video className="w-5 h-5 text-indigo-700" />
        <h3 className="text-sm font-semibold text-gray-900">{t('lms.meeting.title')}</h3>
        {isLive && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-medium">
            {t('lms.meeting.live')}
          </span>
        )}
        {hasEnded && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
            {t('lms.meeting.ended')}
          </span>
        )}
      </div>

      <p className="text-xs text-gray-600">{t('lms.meeting.hint')}</p>

      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          placeholder={t('lms.meeting.urlPlaceholder')}
          value={meetingUrl}
          onChange={(e) => setMeetingUrl(e.target.value)}
          disabled={isLive}
        />
        <Button
          type="button"
          variant="outline"
          disabled={saving || isLive || !meetingUrl.trim()}
          onClick={async () => {
            const ok = await patch({ action: 'set_url', meeting_url: meetingUrl.trim() });
            if (ok) toast.success(t('lms.meeting.urlSaved'));
          }}
        >
          <Link2 className="w-4 h-4 mr-1" />
          {t('lms.meeting.saveUrl')}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={saving || isLive}
          onClick={async () => {
            const ok = await patch({ action: 'generate_jitsi' });
            if (ok) toast.success(t('lms.meeting.jitsiCreated'));
          }}
        >
          <Wand2 className="w-4 h-4 mr-1" />
          {t('lms.meeting.createJitsi')}
        </Button>
      </div>

      {data?.meeting_url && (
        <div className="flex flex-wrap gap-2">
          {!isLive && !hasEnded && (
            <Button
              type="button"
              disabled={saving}
              onClick={async () => {
                const ok = await patch({ action: 'start' });
                if (ok) toast.success(t('lms.meeting.started'));
              }}
            >
              <Play className="w-4 h-4 mr-2" />
              {t('lms.meeting.startClass')}
            </Button>
          )}
          {isLive && (
            <>
              <Button
                type="button"
                variant="default"
                disabled={saving}
                onClick={async () => {
                  const res = await fetch('/api/meet/join', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ session_log_id: data.session_log_id }),
                  });
                  const json = await res.json();
                  if (!res.ok) {
                    toast.error(json.error || t('lms.meeting.joinFailed'));
                    return;
                  }
                  await load();
                  onUpdated?.();
                  window.open(json.meeting_url, '_blank', 'noopener,noreferrer');
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                {t('lms.meeting.joinAsTeacher')}
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={saving}
                onClick={async () => {
                  const ok = await patch({ action: 'end' });
                  if (ok) toast.success(t('lms.meeting.endedSuccess'));
                }}
              >
                <Square className="w-4 h-4 mr-2" />
                {t('lms.meeting.endClass')}
              </Button>
            </>
          )}
          {data.meeting_url && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => copyText(data.meeting_url!)}
            >
              <Copy className="w-4 h-4 mr-1" />
              {t('lms.meeting.copyMeetLink')}
            </Button>
          )}
          {!isLive && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={() => patch({ action: 'clear' })}
            >
              {t('lms.meeting.clear')}
            </Button>
          )}
        </div>
      )}

      {data?.student_join_links && data.student_join_links.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-700 mb-2">{t('lms.meeting.studentLinks')}</p>
          <ul className="space-y-1 max-h-32 overflow-y-auto text-xs">
            {data.student_join_links.map((s) => (
              <li key={s.registration_id} className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-gray-800">{s.student_name}</span>
                {s.join_url ? (
                  <button
                    type="button"
                    className="text-indigo-600 hover:underline inline-flex items-center gap-1"
                    onClick={() => copyText(s.join_url!)}
                  >
                    <Copy className="w-3 h-3" />
                    {t('lms.meeting.copyJoinLink')}
                  </button>
                ) : (
                  <span className="text-gray-400">{t('lms.meeting.noToken')}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {data &&
        (data.teacher_joined_at || data.attendances.some((a) => a.joined_at)) && (
        <div>
          <p className="text-xs font-medium text-gray-700 mb-2">{t('lms.meeting.joinLog')}</p>
          <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white text-xs">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-2 px-3">{t('lms.sessions.tableStudent')}</th>
                  <th className="text-left py-2 px-3">{t('lms.meeting.joinedAt')}</th>
                  <th className="text-left py-2 px-3">{t('lms.meeting.leftAt')}</th>
                  <th className="text-left py-2 px-3">{t('lms.meeting.duration')}</th>
                  <th className="text-left py-2 px-3">{t('lms.sessions.tableStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {data.teacher_joined_at && (
                  <tr className="border-t border-gray-100 bg-indigo-50/40">
                    <td className="py-2 px-3 font-medium">
                      {data.teacher_name}
                      <span className="ml-1 text-indigo-600">({t('lms.meeting.teacherRole')})</span>
                    </td>
                    <td className="py-2 px-3 text-gray-600">
                      {new Date(data.teacher_joined_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="py-2 px-3 text-gray-600">
                      {data.teacher_left_at
                        ? new Date(data.teacher_left_at).toLocaleString('vi-VN')
                        : '—'}
                    </td>
                    <td className="py-2 px-3">
                      {formatDuration(data.teacher_duration_seconds)}
                    </td>
                    <td className="py-2 px-3">{t('lms.meeting.teacherRole')}</td>
                  </tr>
                )}
                {data.attendances
                  .filter((a) => a.joined_at)
                  .map((a) => (
                    <tr key={a.registration_id} className="border-t border-gray-100">
                      <td className="py-2 px-3">{a.student_name}</td>
                      <td className="py-2 px-3 text-gray-600">
                        {a.joined_at
                          ? new Date(a.joined_at).toLocaleString('vi-VN')
                          : '—'}
                      </td>
                      <td className="py-2 px-3 text-gray-600">
                        {a.left_at ? new Date(a.left_at).toLocaleString('vi-VN') : '—'}
                      </td>
                      <td className="py-2 px-3">{formatDuration(a.duration_seconds)}</td>
                      <td className="py-2 px-3">{a.status}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
