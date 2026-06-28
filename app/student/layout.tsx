'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, User, LogOut, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/logo';
import { useTranslations } from '@/contexts/locale-context';

interface StudentLayoutProps {
  children: React.ReactNode;
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ email: string; student_profile?: { name: string } } | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        if (data.user.role !== 'student') {
          router.push('/dashboard');
          return;
        }
        setUser(data.user);
      } catch {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  const menuItems = [
    { href: '/student', label: t('nav.student.myCourses'), icon: BookOpen },
    { href: '/student/profile', label: t('nav.student.profile'), icon: User },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40">
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <Logo size="md" showText={false} />
            <p className="text-sm text-content-muted mt-2">{t('nav.student.roleLabel')}</p>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/student' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-blue-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-blue-700 hover:bg-gray-50"
            >
              <Home className="w-5 h-5" />
              <span>{t('nav.student.exploreCourses')}</span>
            </Link>
          </nav>
          <div className="p-4 border-t border-gray-200">
            <p className="text-sm font-medium text-blue-900 truncate">
              {user?.student_profile?.name || user?.email}
            </p>
            <Button onClick={handleLogout} variant="outline" className="w-full mt-3" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              {t('common.logout')}
            </Button>
          </div>
        </div>
      </aside>
      <main className="ml-64 p-8">{children}</main>
    </div>
  );
}
