'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Globe, Palette, Music, Code, Brush, Users, Target, Award, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AboutPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const galleryImages = [
    { src: '/gallery-1.png', alt: 'Lớp học thực tế 1' },
    { src: '/gallery-2.png', alt: 'Lớp học thực tế 2' },
    { src: '/gallery-3.png', alt: 'Lớp học thực tế 3' },
    { src: '/gallery-4.png', alt: 'Lớp học thực tế 4' },
    { src: '/gallery-5.png', alt: 'Lớp học thực tế 5' },
  ];

  // Duplicate images for seamless infinite loop
  // We duplicate to allow smooth scrolling in both directions
  const allImages = [...galleryImages, ...galleryImages, ...galleryImages];

  const nextImages = () => {
    setCurrentIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImages = () => {
    setCurrentIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  // Auto-play carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % galleryImages.length);
    }, 3000); // 3 seconds

    return () => clearInterval(interval);
  }, [galleryImages.length]);

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">Giới thiệu</h1>
          <p className="text-xl text-blue-600 max-w-3xl mx-auto">
            Học tiếng Anh thông qua đam mê của bạn - Kết nối với giáo viên người nước ngoài tài năng
          </p>
        </div>

        {/* Main Concept */}
        <section className="mb-16">
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <div className="flex items-center mb-6">
              <Globe className="w-10 h-10 text-blue-600 mr-4" />
              <h2 className="text-2xl font-bold text-blue-900">Phương pháp học tiếng Anh đột phá</h2>
            </div>
            <div className="space-y-4 text-blue-700 leading-relaxed">
              <p>
                <strong className="text-blue-900">TeachMe Skills</strong> là nền tảng kết nối học viên Việt Nam 
                với các giáo viên người nước ngoài đang sinh sống và làm việc tại Việt Nam. Điều đặc biệt là 
                các giáo viên của chúng tôi không chỉ là chuyên gia tiếng Anh, mà còn là những người có nhiều 
                kỹ năng và kiến thức chuyên sâu trong các lĩnh vực như:
              </p>
              
              {/* Skills with Images */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
                {/* Coding */}
                <div className="relative group">
                  <div className="relative h-48 rounded-lg overflow-hidden mb-3">
                    <Image
                      src="/about-coding.png"
                      alt="Lớp học lập trình"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Code className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Lập trình</span>
                  </div>
                </div>

                {/* Music */}
                <div className="relative group">
                  <div className="relative h-48 rounded-lg overflow-hidden mb-3">
                    <Image
                      src="/about-music.png"
                      alt="Lớp học guitar"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Music className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Âm nhạc</span>
                  </div>
                </div>

                {/* Art */}
                <div className="relative group">
                  <div className="relative h-48 rounded-lg overflow-hidden mb-3">
                    <Image
                      src="/about-art.png"
                      alt="Lớp học hội họa"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Palette className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Hội họa</span>
                  </div>
                </div>
              </div>

              <p>
                Chúng tôi tin rằng việc học tiếng Anh sẽ trở nên hiệu quả và thú vị hơn nhiều khi bạn học 
                thông qua những gì bạn đam mê. Thay vì học tiếng Anh một cách khô khan, bạn sẽ được học tiếng Anh 
                trong quá trình khám phá và phát triển kỹ năng mà bạn yêu thích.
              </p>
            </div>
          </div>
        </section>

        {/* Why This Works */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Tại sao phương pháp này hiệu quả?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Target className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Học qua đam mê</h3>
              <p className="text-blue-600 text-sm">
                Khi bạn học tiếng Anh thông qua điều bạn yêu thích, bạn sẽ có động lực và hứng thú hơn, 
                giúp việc học trở nên tự nhiên và dễ dàng.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Users className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Giáo viên đa tài</h3>
              <p className="text-blue-600 text-sm">
                Các giáo viên người nước ngoài của chúng tôi vừa là chuyên gia tiếng Anh, vừa có kiến thức 
                sâu về các lĩnh vực chuyên môn, mang đến trải nghiệm học tập phong phú.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Award className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Kết quả kép</h3>
              <p className="text-blue-600 text-sm">
                Bạn không chỉ cải thiện tiếng Anh mà còn phát triển kỹ năng chuyên môn, tạo ra giá trị 
                kép cho bản thân.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Cách thức hoạt động</h2>
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">Chọn kỹ năng bạn yêu thích</h3>
                  <p className="text-blue-600">
                    Tìm kiếm khóa học về kỹ năng mà bạn đam mê - từ hội họa, âm nhạc, thiết kế đến lập trình.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">Học với giáo viên người nước ngoài</h3>
                  <p className="text-blue-600">
                    Kết nối với giáo viên có chuyên môn trong lĩnh vực đó, học cả kỹ năng và tiếng Anh cùng lúc.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">Thực hành và phát triển</h3>
                  <p className="text-blue-600">
                    Thông qua các bài tập và dự án thực tế, bạn sẽ vừa nâng cao kỹ năng chuyên môn, 
                    vừa cải thiện khả năng tiếng Anh một cách tự nhiên.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Lợi ích khi học với chúng tôi</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">✓ Học tiếng Anh tự nhiên</h3>
              <p className="text-blue-600 text-sm">
                Không còn cảm giác "học tiếng Anh" mà là "sử dụng tiếng Anh" trong quá trình học kỹ năng. 
                Điều này giúp bạn tiếp thu ngôn ngữ một cách tự nhiên và lâu dài.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">✓ Phát triển kỹ năng chuyên môn</h3>
              <p className="text-blue-600 text-sm">
                Bạn không chỉ học tiếng Anh mà còn phát triển kỹ năng thực sự có giá trị như hội họa, 
                thiết kế, lập trình, âm nhạc...
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">✓ Giáo viên đa văn hóa</h3>
              <p className="text-blue-600 text-sm">
                Học với giáo viên người nước ngoài giúp bạn tiếp xúc với nhiều nền văn hóa khác nhau, 
                mở rộng tầm nhìn và hiểu biết.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">✓ Linh hoạt về thời gian</h3>
              <p className="text-blue-600 text-sm">
                Bạn có thể chọn thời gian học phù hợp với lịch trình của mình, học tại nhà hoặc tại 
                địa điểm thuận tiện.
              </p>
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">Hình ảnh thực tế</h2>
          <div className="relative">
            <div className="flex items-center justify-center space-x-4">
              <Button
                onClick={prevImages}
                variant="outline"
                size="sm"
                className="flex-shrink-0"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              
              <div className="flex-1 overflow-hidden">
                <div 
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{
                    transform: `translateX(-${(galleryImages.length + currentIndex) * (100 / 3)}%)`
                  }}
                >
                  {allImages.map((image, index) => (
                    <div 
                      key={index} 
                      className="relative group flex-shrink-0"
                      style={{ width: `${100 / 3}%` }}
                    >
                      <div className="px-3">
                        <div className="relative h-64 rounded-lg overflow-hidden shadow-md">
                          <Image
                            src={image.src}
                            alt={image.alt}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={nextImages}
                variant="outline"
                size="sm"
                className="flex-shrink-0"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Pagination Dots */}
            <div className="flex justify-center mt-6 space-x-2">
              {galleryImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    currentIndex === index ? 'bg-blue-600' : 'bg-blue-300'
                  }`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center bg-gradient-to-r from-blue-600 to-blue-800 text-white p-12 rounded-lg">
          <h2 className="text-3xl font-bold mb-4">Sẵn sàng bắt đầu hành trình học tập của bạn?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Khám phá các khóa học và tìm giáo viên phù hợp với đam mê của bạn
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-blue-50">
                Xem khóa học
              </Button>
            </Link>
            <Link href="/categories">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-blue-50">
                Xem danh mục
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
