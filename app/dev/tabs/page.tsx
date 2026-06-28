'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DEV_ACCOUNTS } from '@/lib/dev-accounts';
import { ExternalLink, User, GraduationCap } from 'lucide-react';

const ACCOUNTS = [DEV_ACCOUNTS.teacher, DEV_ACCOUNTS.vinhvu];

export default function DevTabsPage() {
  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Not available in production.
      </div>
    );
  }

  const openLogin = (key: string, incognitoHint = false) => {
    const url = `/api/dev/login?as=${key}`;
    if (incognitoHint) {
      window.prompt(
        'Chrome/Safari không cho mở ẩn danh từ trang web.\n\nCopy link này và dán vào cửa sổ ẩn danh (Cmd+Shift+N):',
        `${window.location.origin}${url}`
      );
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dev — 2 tab đăng nhập</h1>
          <p className="text-slate-400 text-sm mt-2">
            Một trình duyệt chỉ giữ một cookie đăng nhập. Dùng <strong>tab thường</strong> cho
            giáo viên và <strong>cửa sổ ẩn danh</strong> cho học viên Vinh.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {ACCOUNTS.map((acc) => {
            const Icon = acc.key === 'teacher' ? GraduationCap : User;
            const isStudent = acc.key === 'vinhvu';
            return (
              <Card
                key={acc.key}
                className="bg-slate-900 border-slate-700 text-slate-100"
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Icon className="w-5 h-5 text-blue-400" />
                    {acc.label}
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    {acc.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p>
                    <span className="text-slate-500">Email:</span>
                    <br />
                    <code className="text-emerald-400">{acc.email}</code>
                  </p>
                  <p>
                    <span className="text-slate-500">Mật khẩu:</span>{' '}
                    <code className="text-amber-300">{acc.password}</code>
                  </p>
                  {isStudent ? (
                    <Button
                      type="button"
                      className="w-full bg-violet-600 hover:bg-violet-500"
                      onClick={() => openLogin(acc.key, true)}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Link cho cửa sổ ẩn danh
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className="w-full"
                      onClick={() => openLogin(acc.key)}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Mở tab Giáo viên
                    </Button>
                  )}
                  <Link
                    href={`/api/dev/login?as=${acc.key}`}
                    className="block text-center text-xs text-slate-500 hover:text-slate-300"
                  >
                    Đăng nhập trong tab này
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-base">Tự mở 2 cửa sổ (macOS)</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-400 space-y-2">
            <p>Trong terminal, khi server đang chạy:</p>
            <code className="block bg-slate-800 rounded px-3 py-2 text-emerald-400">
              npm run dev:open-tabs
            </code>
            <p>
              Hoặc đăng nhập thủ công tại{' '}
              <Link href="/login" className="text-blue-400 underline">
                /login
              </Link>
            </p>
          </CardContent>
        </Card>

        <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
          ← Về trang chủ
        </Link>
      </div>
    </div>
  );
}
