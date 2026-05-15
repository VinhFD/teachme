'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BookOpen, Plus, Edit, Eye, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Course {
  id: string;
  title: string;
  category: {
    name: string;
    icon?: string;
  };
  is_published: boolean;
  created_at: string;
  updated_at: string;
  registrations: { id: string }[];
}

export default function CoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/dashboard/courses');
      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }
      const data = await response.json();
      setCourses(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId: string, courseTitle: string) => {
    if (!confirm(`Bạn có chắc muốn xóa khóa học "${courseTitle}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/dashboard/courses/${courseId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete course');
      }

      toast.success('Xóa khóa học thành công');
      fetchCourses();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete course');
    }
  };

  const handleTogglePublish = async (courseId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/dashboard/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: !currentStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update course');
      }

      toast.success(currentStatus ? 'Đã ẩn khóa học' : 'Đã xuất bản khóa học');
      fetchCourses();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update course');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-blue-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">Khóa học</h1>
          <p className="text-blue-600 mt-1">Quản lý tất cả khóa học của bạn</p>
        </div>
        <Link href="/dashboard/courses/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Tạo khóa học mới
          </Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Chưa có khóa học nào
            </h3>
            <p className="text-blue-600 mb-6">
              Bắt đầu tạo khóa học đầu tiên của bạn
            </p>
            <Link href="/dashboard/courses/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Tạo khóa học mới
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tiêu đề</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Đăng ký</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>
                    <div className="font-medium text-blue-900">{course.title}</div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-blue-600">
                      {course.category.icon} {course.category.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    {course.is_published ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Đã xuất bản
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        <XCircle className="w-3 h-3 mr-1" />
                        Bản nháp
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-blue-600">
                      {course.registrations?.length || 0} đăng ký
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-blue-600">
                      {new Date(course.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link href={`/course/${course.id}`} target="_blank">
                        <Button variant="ghost" size="sm" title="Xem" className="text-blue-600 hover:text-blue-700">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href={`/dashboard/courses/${course.id}/edit`}>
                        <Button variant="ghost" size="sm" title="Sửa" className="text-blue-600 hover:text-blue-700">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTogglePublish(course.id, course.is_published)}
                        title={course.is_published ? 'Ẩn' : 'Xuất bản'}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        {course.is_published ? (
                          <XCircle className="w-4 h-4 text-blue-500" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(course.id, course.title)}
                        title="Xóa"
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
