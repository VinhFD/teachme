'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

interface Profile {
  name: string;
  phone: string;
  location?: string | null;
}

export default function StudentProfilePage() {
  const t = useTranslations();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Profile>({ name: '', phone: '', location: '' });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/student/profile');
        if (res.ok) {
          const data = await res.json();
          setForm({
            name: data.name || '',
            phone: data.phone || '',
            location: data.location || '',
          });
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      toast.success(t('student.profile.saved'));
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t('student.profile.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">{t('student.profile.title')}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{t('student.profile.personalInfo')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-blue-700 mb-1">
              {t('common.name')}
            </label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-blue-700 mb-1">
              {t('common.phone')}
            </label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-blue-700 mb-1">
              {t('common.address')}
            </label>
            <Input
              id="location"
              value={form.location || ''}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            {saving ? t('student.profile.saving') : t('student.profile.saveProfile')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
