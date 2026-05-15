'use client';

import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin } from 'lucide-react';

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">Về chúng tôi</h1>
          <p className="text-xl text-blue-600 max-w-3xl mx-auto">
            Tìm hiểu thêm về đội ngũ và sứ mệnh của chúng tôi
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-blue-900 mb-4">Sứ mệnh</h2>
            <p className="text-blue-700 leading-relaxed">
              Chúng tôi cam kết mang đến nền tảng giáo dục trực tuyến chất lượng cao, 
              giúp mọi người có cơ hội học tập và phát triển kỹ năng một cách dễ dàng và hiệu quả.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-blue-900 mb-4">Tầm nhìn</h2>
            <p className="text-blue-700 leading-relaxed">
              Trở thành nền tảng giáo dục trực tuyến hàng đầu, kết nối hàng triệu học viên 
              với các giảng viên tài năng trên toàn quốc.
            </p>
          </div>
        </div>

        {/* Values */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Giá trị cốt lõi</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Chất lượng</h3>
              <p className="text-blue-600 text-sm">
                Đảm bảo chất lượng đào tạo cao nhất cho mọi khóa học
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Đổi mới</h3>
              <p className="text-blue-600 text-sm">
                Không ngừng cải tiến và áp dụng công nghệ mới
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Tận tâm</h3>
              <p className="text-blue-600 text-sm">
                Luôn đặt lợi ích của học viên lên hàng đầu
              </p>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="bg-white p-8 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Liên hệ với chúng tôi</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <Mail className="w-6 h-6 text-blue-600" />
              <div>
                <p className="text-sm text-blue-500">Email</p>
                <p className="text-blue-900 font-medium">contact@teachme.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Phone className="w-6 h-6 text-blue-600" />
              <div>
                <p className="text-sm text-blue-500">Điện thoại</p>
                <p className="text-blue-900 font-medium">1900 1234</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <MapPin className="w-6 h-6 text-blue-600" />
              <div>
                <p className="text-sm text-blue-500">Địa chỉ</p>
                <p className="text-blue-900 font-medium">Hà Nội, Việt Nam</p>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-center text-blue-600 mb-4">Theo dõi chúng tôi</p>
            <div className="flex justify-center space-x-4">
              <a href="#" className="text-blue-600 hover:text-blue-700">
                <Facebook className="w-6 h-6" />
              </a>
              <a href="#" className="text-blue-600 hover:text-blue-700">
                <Twitter className="w-6 h-6" />
              </a>
              <a href="#" className="text-blue-600 hover:text-blue-700">
                <Linkedin className="w-6 h-6" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
