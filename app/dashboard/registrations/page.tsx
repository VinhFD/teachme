'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, Phone, MapPin, User, BookOpen, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface Registration {
  id: string;
  student_name: string;
  phone: string;
  student_location: string;
  note?: string;
  available_time_slots?: string;
  created_at: string;
  course: {
    id: string;
    title: string;
    category: {
      name: string;
      icon?: string;
    };
  };
}

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/dashboard/registrations');
      if (!response.ok) {
        throw new Error('Failed to fetch registrations');
      }
      const data = await response.json();
      setRegistrations(data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      reg.student_name.toLowerCase().includes(query) ||
      reg.phone.includes(query) ||
      reg.course.title.toLowerCase().includes(query) ||
      reg.student_location.toLowerCase().includes(query)
    );
  });

  const parseTimeSlots = (slots?: string) => {
    if (!slots) return [];
    try {
      return JSON.parse(slots);
    } catch {
      return [];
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
          <h1 className="text-3xl font-bold text-blue-900">Đăng ký</h1>
          <p className="text-blue-600 mt-1">Quản lý tất cả đăng ký khóa học</p>
        </div>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Tìm kiếm theo tên, SĐT, khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      {filteredRegistrations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              {searchQuery ? 'Không tìm thấy đăng ký nào' : 'Chưa có đăng ký nào'}
            </h3>
            <p className="text-blue-600">
              {searchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Các đăng ký sẽ hiển thị ở đây'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Tổng số đăng ký: {filteredRegistrations.length}</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Học viên</TableHead>
                <TableHead>Khóa học</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead>Địa chỉ</TableHead>
                <TableHead>Thời gian học</TableHead>
                <TableHead>Ngày đăng ký</TableHead>
                <TableHead>Ghi chú</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRegistrations.map((registration) => {
                const timeSlots = parseTimeSlots(registration.available_time_slots);
                
                return (
                  <TableRow key={registration.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">{registration.student_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{registration.course.title}</div>
                        <div className="text-sm text-blue-600">
                          {registration.course.category.icon} {registration.course.category.name}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1 text-blue-600">
                        <Phone className="w-4 h-4" />
                        <span>{registration.phone}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1 text-blue-600">
                        <MapPin className="w-4 h-4" />
                        <span>{registration.student_location}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {timeSlots.length > 0 ? (
                        <div className="space-y-1">
                          {timeSlots.map((slot: string, index: number) => (
                            <div key={index} className="flex items-center text-sm text-blue-600">
                              <Calendar className="w-3 h-3 mr-1" />
                              {slot}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-sm text-blue-500">Chưa có</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-blue-600">
                        {new Date(registration.created_at).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </TableCell>
                    <TableCell>
                      {registration.note ? (
                        <div className="max-w-xs">
                          <p className="text-sm text-blue-600 line-clamp-2">{registration.note}</p>
                        </div>
                      ) : (
                        <span className="text-sm text-blue-500">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
