'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Users, FileText, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    publishedCourses: 0,
    totalRegistrations: 0,
    pendingRegistrations: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [coursesRes, registrationsRes] = await Promise.all([
        fetch('/api/dashboard/courses/stats'),
        fetch('/api/dashboard/registrations/stats'),
      ]);

      const coursesData = await coursesRes.json();
      const registrationsData = await registrationsRes.json();

      setStats({
        totalCourses: coursesData.total || 0,
        publishedCourses: coursesData.published || 0,
        totalRegistrations: registrationsData.total || 0,
        pendingRegistrations: registrationsData.pending || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Tổng khóa học',
      value: stats.totalCourses,
      icon: BookOpen,
      color: 'blue',
      href: '/dashboard/courses',
    },
    {
      title: 'Đã xuất bản',
      value: stats.publishedCourses,
      icon: TrendingUp,
      color: 'green',
      href: '/dashboard/courses',
    },
    {
      title: 'Tổng đăng ký',
      value: stats.totalRegistrations,
      icon: Users,
      color: 'purple',
      href: '/dashboard/registrations',
    },
    {
      title: 'Chờ xử lý',
      value: stats.pendingRegistrations,
      icon: FileText,
      color: 'orange',
      href: '/dashboard/registrations',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-blue-900">Tổng quan</h1>
        <p className="text-gray-600 mt-1">Chào mừng trở lại!</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-50 text-blue-600',
            green: 'bg-green-50 text-green-600',
            purple: 'bg-purple-50 text-purple-600',
            orange: 'bg-orange-50 text-orange-600',
          };

          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-blue-600">
                    {stat.title}
                  </CardTitle>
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

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Thao tác nhanh</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link href="/dashboard/courses/new">
              <Button>
                <BookOpen className="w-4 h-4 mr-2" />
                Tạo khóa học mới
              </Button>
            </Link>
            <Link href="/dashboard/profile">
              <Button variant="outline">
                Cập nhật hồ sơ
              </Button>
            </Link>
            <Link href="/dashboard/courses">
              <Button variant="outline">
                Quản lý khóa học
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
