'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Users, FileText, TrendingUp, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/contexts/locale-context';

export default function DashboardPage() {
  const t = useTranslations();
  const [stats, setStats] = useState({
    totalCourses: 0,
    publishedCourses: 0,
    totalRegistrations: 0,
    pendingRegistrations: 0,
    totalClasses: 0,
    classStudents: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [coursesRes, registrationsRes, classesRes] = await Promise.all([
        fetch('/api/dashboard/courses/stats'),
        fetch('/api/dashboard/registrations/stats'),
        fetch('/api/dashboard/study-groups/stats'),
      ]);

      const coursesData = await coursesRes.json();
      const registrationsData = await registrationsRes.json();
      const classesData = classesRes.ok ? await classesRes.json() : {};

      setStats({
        totalCourses: coursesData.total || 0,
        publishedCourses: coursesData.published || 0,
        totalRegistrations: registrationsData.total || 0,
        pendingRegistrations: registrationsData.pending || 0,
        totalClasses: classesData.total || 0,
        classStudents: classesData.totalStudents || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: t('dashboard.overview.totalCourses'),
      value: stats.totalCourses,
      icon: BookOpen,
      color: 'blue',
      href: '/dashboard/courses',
    },
    {
      title: t('dashboard.overview.published'),
      value: stats.publishedCourses,
      icon: TrendingUp,
      color: 'green',
      href: '/dashboard/courses',
    },
    {
      title: t('dashboard.overview.classes'),
      value: stats.totalClasses,
      icon: GraduationCap,
      color: 'indigo',
      href: '/dashboard/classes',
    },
    {
      title: t('dashboard.overview.studentsInClass'),
      value: stats.classStudents,
      icon: Users,
      color: 'purple',
      href: '/dashboard/classes',
    },
    {
      title: t('dashboard.overview.totalRegistrations'),
      value: stats.totalRegistrations,
      icon: FileText,
      color: 'orange',
      href: '/dashboard/registrations',
    },
    {
      title: t('dashboard.overview.pending'),
      value: stats.pendingRegistrations,
      icon: TrendingUp,
      color: 'green',
      href: '/dashboard/registrations',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-blue-900">{t('dashboard.overview.title')}</h1>
        <p className="text-gray-600 mt-1">{t('dashboard.overview.welcome')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-50 text-blue-600',
            green: 'bg-green-50 text-green-600',
            indigo: 'bg-indigo-50 text-indigo-600',
            purple: 'bg-purple-50 text-purple-600',
            orange: 'bg-orange-50 text-orange-600',
          };

          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-blue-600">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.overview.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link href="/dashboard/courses/new">
              <Button>
                <BookOpen className="w-4 h-4 mr-2" />
                {t('dashboard.overview.createCourse')}
              </Button>
            </Link>
            <Link href="/dashboard/profile">
              <Button variant="outline">{t('dashboard.overview.updateProfile')}</Button>
            </Link>
            <Link href="/dashboard/courses">
              <Button variant="outline">{t('dashboard.overview.manageCourses')}</Button>
            </Link>
            <Link href="/dashboard/classes">
              <Button variant="outline">
                <GraduationCap className="w-4 h-4 mr-2" />
                {t('dashboard.overview.manageClasses')}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
