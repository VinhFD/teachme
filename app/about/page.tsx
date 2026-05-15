'use client';

import Image from 'next/image';
import { useState, useEffect, useMemo } from 'react';
import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Globe, Palette, Music, Code, Users, Target, Award, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

export default function AboutPage() {
  const t = useTranslations();

  const [currentIndex, setCurrentIndex] = useState(0);
  const galleryImages = useMemo(
    () =>
      [1, 2, 3, 4, 5].map((n) => ({
        src: `/gallery-${n}.png`,
        alt: t('pages.about.galleryAlt', { n }),
      })),
    [t]
  );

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
          <h1 className="text-4xl font-bold text-blue-900 mb-4">{t('pages.about.title')}</h1>
          <p className="text-xl text-blue-600 max-w-3xl mx-auto">{t('pages.about.subtitle')}</p>
        </div>

        {/* Main Concept */}
        <section className="mb-16">
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <div className="flex items-center mb-6">
              <Globe className="w-10 h-10 text-blue-600 mr-4" />
              <h2 className="text-2xl font-bold text-blue-900">{t('pages.about.methodTitle')}</h2>
            </div>
            <div className="space-y-4 text-blue-700 leading-relaxed">
              <p>{t('pages.about.methodIntro')}</p>

              {/* Skills with Images */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
                {/* Coding */}
                <div className="relative group">
                  <div className="relative h-48 rounded-lg overflow-hidden mb-3">
                    <Image
                      src="/about-coding.png"
                      alt={t('pages.about.codingClassAlt')}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Code className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">{t('pages.about.programming')}</span>
                  </div>
                </div>

                {/* Music */}
                <div className="relative group">
                  <div className="relative h-48 rounded-lg overflow-hidden mb-3">
                    <Image
                      src="/about-music.png"
                      alt={t('pages.about.musicClassAlt')}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Music className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">{t('pages.about.music')}</span>
                  </div>
                </div>

                {/* Art */}
                <div className="relative group">
                  <div className="relative h-48 rounded-lg overflow-hidden mb-3">
                    <Image
                      src="/about-art.png"
                      alt={t('pages.about.artClassAlt')}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Palette className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">{t('pages.about.painting')}</span>
                  </div>
                </div>
              </div>

              <p>{t('pages.about.methodOutro')}</p>
            </div>
          </div>
        </section>

        {/* Why This Works */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">{t('pages.about.whyEffective')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Target className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.about.passionTitle')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.passionDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Users className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.about.talentedTeachers')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.talentedTeachersDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <Award className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.about.dualResults')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.dualResultsDesc')}</p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">{t('pages.about.howItWorks')}</h2>
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.about.step1Title')}</h3>
                  <p className="text-blue-600">{t('pages.about.step1Desc')}</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.about.step2Title')}</h3>
                  <p className="text-blue-600">{t('pages.about.step2Desc')}</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.about.step3Title')}</h3>
                  <p className="text-blue-600">{t('pages.about.step3Desc')}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">{t('pages.about.benefits')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">{t('pages.about.naturalEnglish')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.naturalEnglishDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">{t('pages.about.professionalSkills')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.professionalSkillsDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">{t('pages.about.multicultural')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.multiculturalDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">{t('pages.about.flexible')}</h3>
              <p className="text-blue-600 text-sm">{t('pages.about.flexibleDesc')}</p>
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">{t('pages.about.gallery')}</h2>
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
                    transform: `translateX(-${(galleryImages.length + currentIndex) * (100 / 3)}%)`,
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
                  aria-label={t('pages.about.galleryGoTo', { n: index + 1 })}
                />
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center bg-gradient-to-r from-blue-600 to-blue-800 text-white p-12 rounded-lg">
          <h2 className="text-3xl font-bold mb-4">{t('pages.about.ctaTitle')}</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">{t('pages.about.ctaSubtitle')}</p>
          <div className="flex justify-center space-x-4">
            <Link href="/">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-blue-50">
                {t('pages.about.viewCourses')}
              </Button>
            </Link>
            <Link href="/categories">
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-blue-50">
                {t('pages.about.viewCategories')}
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
