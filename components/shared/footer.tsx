'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Logo } from './logo';
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useLocale, useTranslations } from '@/contexts/locale-context';

interface Category {
  id: string;
  name: string;
  slug: string;
  courseCount: number;
}

export function Footer() {
  const t = useTranslations();
  const { locale } = useLocale();
  const currentYear = new Date().getFullYear();
  const [popularCategories, setPopularCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`/api/categories?locale=${locale}`);
        const data = await response.json();
        // Get top 4 child categories with most courses
        const allChildren: Category[] = [];
        data.forEach((parent: any) => {
          if (parent.children && parent.children.length > 0) {
            parent.children.forEach((child: any) => {
              if (child.courseCount && child.courseCount > 0) {
                allChildren.push({
                  id: child.id,
                  name: child.name,
                  slug: child.slug,
                  courseCount: child.courseCount,
                });
              }
            });
          } else {
            allChildren.push({
              id: parent.id,
              name: parent.name,
              slug: parent.slug,
              courseCount: parent.courseCount || 0,
            });
          }
        });
        // Sort by courseCount and take top 4
        const sorted = allChildren.sort((a, b) => b.courseCount - a.courseCount).slice(0, 4);
        setPopularCategories(sorted);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, [locale]);

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <Logo size="md" showText={false} />
            <p className="text-content text-sm leading-relaxed">{t('footer.tagline')}</p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-blue-700 hover:text-blue-800 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-blue-700 hover:text-blue-800 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-blue-700 hover:text-blue-800 transition-colors"
                aria-label="Youtube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-blue-900 font-semibold mb-4">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  {t('nav.public.about')}
                </Link>
              </li>
              <li>
                <Link href="/" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  {t('nav.public.courses')}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  {t('nav.public.categories')}
                </Link>
              </li>
              <li>
                <Link href="/about-us" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  {t('nav.public.aboutUs')}
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  {t('nav.public.login')}
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  {t('nav.public.registerStudent')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-blue-900 font-semibold mb-4">{t('footer.popularCategories')}</h3>
            <ul className="space-y-2">
              {popularCategories.length > 0 ? (
                <>
                  {popularCategories.map((category) => (
                    <li key={category.id}>
                      <Link 
                        href={`/?categoryId=${category.id}`} 
                        className="text-blue-700 hover:text-blue-800 text-sm transition-colors"
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/categories" className="text-blue-700 hover:text-blue-800 text-sm transition-colors font-medium">
                      {t('footer.viewAllCategoriesArrow')}
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <Link href="/categories" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                    {t('footer.viewAllCategories')}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-blue-900 font-semibold mb-4">{t('footer.contact')}</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <Mail className="w-5 h-5 text-content mt-0.5 flex-shrink-0" />
                <a href="mailto:contact@teachme.com" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  contact@teachme.com
                </a>
              </li>
              <li className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-content mt-0.5 flex-shrink-0" />
                <a href="tel:+84123456789" className="text-blue-700 hover:text-blue-800 text-sm transition-colors">
                  +84 123 456 789
                </a>
              </li>
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-content mt-0.5 flex-shrink-0" />
                <span className="text-content text-sm">
                  {t('footer.location')}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-content text-sm">
              {t('footer.copyright', { year: currentYear })}
            </p>
            <div className="flex space-x-6 text-sm">
              <Link href="#" className="text-blue-700 hover:text-blue-800 transition-colors">
                {t('footer.privacy')}
              </Link>
              <Link href="#" className="text-blue-700 hover:text-blue-800 transition-colors">
                {t('footer.terms')}
              </Link>
              <Link href="#" className="text-blue-700 hover:text-blue-800 transition-colors">
                {t('footer.faq')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
