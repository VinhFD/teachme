'use client';

import { PublicHeader } from '@/components/shared/public-header';
import { Footer } from '@/components/shared/footer';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

export default function AboutUsPage() {
  const t = useTranslations();

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">{t('pages.aboutUs.title')}</h1>
          <p className="text-xl text-content max-w-3xl mx-auto">{t('pages.aboutUs.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-blue-900 mb-4">{t('pages.aboutUs.mission')}</h2>
            <p className="text-blue-700 leading-relaxed">{t('pages.aboutUs.missionBody')}</p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-blue-900 mb-4">{t('pages.aboutUs.vision')}</h2>
            <p className="text-blue-700 leading-relaxed">{t('pages.aboutUs.visionBody')}</p>
          </div>
        </div>

        <section className="mb-16">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">{t('pages.aboutUs.values')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.aboutUs.quality')}</h3>
              <p className="text-content text-sm">{t('pages.aboutUs.qualityDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.aboutUs.innovation')}</h3>
              <p className="text-content text-sm">{t('pages.aboutUs.innovationDesc')}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('pages.aboutUs.dedication')}</h3>
              <p className="text-content text-sm">{t('pages.aboutUs.dedicationDesc')}</p>
            </div>
          </div>
        </section>

        <section className="bg-white p-8 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">{t('pages.aboutUs.contactUs')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <Mail className="w-6 h-6 text-content" />
              <div>
                <p className="text-sm text-content-muted">{t('pages.aboutUs.emailLabel')}</p>
                <p className="text-blue-900 font-medium">contact@teachme.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Phone className="w-6 h-6 text-content" />
              <div>
                <p className="text-sm text-content-muted">{t('pages.aboutUs.phone')}</p>
                <p className="text-blue-900 font-medium">1900 1234</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <MapPin className="w-6 h-6 text-content" />
              <div>
                <p className="text-sm text-content-muted">{t('common.address')}</p>
                <p className="text-blue-900 font-medium">{t('footer.location')}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-center text-content mb-4">{t('pages.aboutUs.followUs')}</p>
            <div className="flex justify-center space-x-4">
              <a href="#" className="text-blue-700 hover:text-blue-800" aria-label="Facebook">
                <Facebook className="w-6 h-6" />
              </a>
              <a href="#" className="text-blue-700 hover:text-blue-800" aria-label="Twitter">
                <Twitter className="w-6 h-6" />
              </a>
              <a href="#" className="text-blue-700 hover:text-blue-800" aria-label="LinkedIn">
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
