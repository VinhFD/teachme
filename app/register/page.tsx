'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslations } from '@/contexts/locale-context';

export default function RegisterPage() {
  const router = useRouter();
  const t = useTranslations();
  const { user, loading: authLoading, checkAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    role: 'teacher' as 'teacher' | 'admin',
  });

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error(t('auth.registerTeacher.passwordMismatch'));
      return;
    }

    if (formData.password.length < 6) {
      toast.error(t('auth.registerTeacher.passwordMinLength'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role: formData.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t('auth.registerTeacher.failed'));
      }

      toast.success(t('auth.registerTeacher.success'));
      await checkAuth();
      router.push('/dashboard');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : t('auth.registerTeacher.failed'));
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-blue-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo size="lg" showText={false} />
          </div>
          <CardTitle className="text-2xl">{t('auth.registerTeacher.title')}</CardTitle>
          <CardDescription>{t('auth.registerTeacher.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.email')}
              </label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                placeholder={t('auth.login.emailPlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.password')}
              </label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                placeholder={t('auth.login.passwordPlaceholder')}
                minLength={6}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.confirmPassword')}
              </label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                placeholder={t('auth.login.passwordPlaceholder')}
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('auth.registerTeacher.submitting') : t('auth.registerTeacher.submit')}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm space-y-2">
            <p>
              <span className="text-blue-600">{t('auth.registerTeacher.hasAccount')} </span>
              <Link href="/login" className="text-blue-600 hover:underline">
                {t('common.login')}
              </Link>
            </p>
            <p>
              <span className="text-gray-500">{t('auth.registerTeacher.isStudent')} </span>
              <Link href="/register/student" className="text-blue-600 hover:underline">
                {t('auth.registerTeacher.registerStudent')}
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
