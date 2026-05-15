'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { useAuth } from '@/contexts/AuthContext';
import { User, LogOut } from 'lucide-react';

interface PublicHeaderProps {
  showBackButton?: boolean;
  backHref?: string;
  backLabel?: string;
}

export function PublicHeader({ showBackButton = false, backHref = '/', backLabel = 'Quay lại' }: PublicHeaderProps) {
  const { user, loading, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 py-1">
            <Logo size="lg" showText={false} />
            {showBackButton && (
              <Link href={backHref} className="flex items-center text-blue-600 hover:text-blue-700">
                <span className="font-medium text-sm">{backLabel}</span>
              </Link>
            )}
          </div>
          <nav className="hidden md:flex space-x-6 flex-1 justify-center">
            <Link href="/about" className="text-blue-700 hover:text-blue-600 text-sm uppercase">
              Giới thiệu
            </Link>
            <Link href="/" className="text-blue-700 hover:text-blue-600 text-sm uppercase">
              Khóa học
            </Link>
            <Link href="/categories" className="text-blue-700 hover:text-blue-600 text-sm uppercase">
              Danh mục
            </Link>
            <Link href="/about-us" className="text-blue-700 hover:text-blue-600 text-sm uppercase">
              Về chúng tôi
            </Link>
          </nav>
          <div className="flex items-center space-x-2">
            {loading ? (
              <div className="w-20 h-8"></div>
            ) : user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    {user.teacher_profile?.avatar_url ? (
                      <img
                        src={user.teacher_profile.avatar_url}
                        alt={user.teacher_profile.name || user.email}
                        className="w-4 h-4 rounded-full"
                      />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                    <span>{user.teacher_profile?.name || user.email}</span>
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">Đăng nhập</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Đăng ký</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
