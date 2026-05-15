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
import { getHomePath } from '@/shared/auth-roles';

export default function StudentRegisterPage() {
  const router = useRouter();
  const t = useTranslations();
  const { user, loading: authLoading, checkAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    location: '',
  });

  useEffect(() => {
    if (!authLoading && user) {
      router.push(getHomePath(user.role));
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
          role: 'student',
          name: formData.name,
          phone: formData.phone,
          location: formData.location,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t('student.register.failed'));
      }

      toast.success(t('student.register.success'));
      await checkAuth();
      router.push('/student');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : t('student.register.failed'));
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-blue-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo size="lg" showText={false} />
          </div>
          <CardTitle className="text-2xl">{t('student.register.title')}</CardTitle>
          <CardDescription>{t('student.register.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.name')} <span className="text-red-500">*</span>
              </label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder={t('student.register.namePlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.phone')} <span className="text-red-500">*</span>
              </label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                placeholder={t('student.register.phonePlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.address')}
              </label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder={t('student.register.locationPlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.email')} <span className="text-red-500">*</span>
              </label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                placeholder={t('student.register.emailPlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.password')} <span className="text-red-500">*</span>
              </label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                placeholder={t('auth.login.passwordPlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-blue-700 mb-1">
                {t('common.confirmPassword')} <span className="text-red-500">*</span>
              </label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                minLength={6}
                placeholder={t('auth.login.passwordPlaceholder')}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('student.register.submitting') : t('student.register.submit')}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm space-y-2">
            <p>
              <span className="text-blue-600">{t('student.register.hasAccount')} </span>
              <Link href="/login" className="text-blue-600 hover:underline font-medium">
                {t('common.login')}
              </Link>
            </p>
            <p>
              <span className="text-gray-500">{t('student.register.isTeacher')} </span>
              <Link href="/register" className="text-blue-600 hover:underline">
                {t('student.register.registerTeacher')}
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
