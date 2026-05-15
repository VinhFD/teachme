'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import toast from 'react-hot-toast';
import { User, Save, Upload } from 'lucide-react';
import { FileUploadDragDrop } from '@/components/file-upload-drag-drop';
import { RichContentEditor } from '@/components/shared/rich-content-editor';
import { RichContentBlock } from '@/shared/types';
import { TimeSlotPicker } from '@/components/shared/time-slot-picker';

interface TeacherProfile {
  id: string;
  name?: string;
  nationality?: string;
  languages?: string;
  skills?: string;
  bio?: string;
  avatar_url?: string;
  intro_video_url?: string;
  teaching_locations?: string;
  available_teaching_slots?: string;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    nationality: '',
    languages: [] as string[],
    skills: [] as string[],
    avatar_url: '',
    intro_video_url: '',
    teaching_locations: [] as string[],
    available_teaching_slots: [] as string[],
  });
  const [bioBlocks, setBioBlocks] = useState<RichContentBlock[]>([]);

  const [newLanguage, setNewLanguage] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newLocation, setNewLocation] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/dashboard/profile');
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }
      const data = await response.json();
      setProfile(data);

      // Parse JSON strings to arrays
      setFormData({
        name: data.name || '',
        nationality: data.nationality || '',
        languages: data.languages ? JSON.parse(data.languages) : [],
        skills: data.skills ? JSON.parse(data.skills) : [],
        avatar_url: data.avatar_url || '',
        intro_video_url: data.intro_video_url || '',
        teaching_locations: data.teaching_locations ? JSON.parse(data.teaching_locations) : [],
        available_teaching_slots: data.available_teaching_slots ? JSON.parse(data.available_teaching_slots) : [],
      });

      // Parse bio as RichContentBlocks
      if (data.bio) {
        try {
          const parsed = JSON.parse(data.bio);
          if (Array.isArray(parsed)) {
            setBioBlocks(parsed);
          } else {
            // If it's a plain string, convert to text block
            setBioBlocks([{
              id: `block-${Date.now()}`,
              type: 'text',
              content: data.bio,
              metadata: {}
            }]);
          }
        } catch {
          // If not JSON, treat as plain text
          setBioBlocks([{
            id: `block-${Date.now()}`,
            type: 'text',
            content: data.bio,
            metadata: {}
          }]);
        }
      } else {
        setBioBlocks([]);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/dashboard/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          nationality: formData.nationality,
          languages: JSON.stringify(formData.languages),
          skills: JSON.stringify(formData.skills),
          bio: bioBlocks.length > 0 ? JSON.stringify(bioBlocks) : null,
          avatar_url: formData.avatar_url,
          intro_video_url: formData.intro_video_url,
          teaching_locations: JSON.stringify(formData.teaching_locations),
          available_teaching_slots: JSON.stringify(formData.available_teaching_slots),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save profile');
      }

      toast.success('Cập nhật hồ sơ thành công!');
      fetchProfile();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (url: string) => {
    setFormData({ ...formData, avatar_url: url });
  };

  const addItem = (field: 'languages' | 'skills' | 'teaching_locations', value: string) => {
    if (value.trim()) {
      setFormData({
        ...formData,
        [field]: [...formData[field], value.trim()],
      });
      if (field === 'languages') setNewLanguage('');
      if (field === 'skills') setNewSkill('');
      if (field === 'teaching_locations') setNewLocation('');
    }
  };

  const removeItem = (field: 'languages' | 'skills' | 'teaching_locations', index: number) => {
    setFormData({
      ...formData,
      [field]: formData[field].filter((_, i) => i !== index),
    });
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-blue-900">Hồ sơ giảng viên</h1>
        <p className="text-blue-600 mt-1">Quản lý thông tin hồ sơ của bạn</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cơ bản</CardTitle>
              <CardDescription>
                Thông tin cá nhân và chuyên môn
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-blue-700 mb-1">
                  Họ và tên
                </label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Nguyễn Văn A"
                />
              </div>

              <div>
                <label htmlFor="nationality" className="block text-sm font-medium text-blue-700 mb-1">
                  Quốc tịch
                </label>
                <Input
                  id="nationality"
                  value={formData.nationality}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                  placeholder="VD: Vietnam"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-700 mb-2">
                  Ngôn ngữ
                </label>
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <Input
                      value={newLanguage}
                      onChange={(e) => setNewLanguage(e.target.value)}
                      placeholder="VD: Vietnamese"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addItem('languages', newLanguage);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      onClick={() => addItem('languages', newLanguage)}
                      variant="outline"
                    >
                      Thêm
                    </Button>
                  </div>
                  {formData.languages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.languages.map((lang, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                        >
                          {lang}
                          <button
                            type="button"
                            onClick={() => removeItem('languages', index)}
                            className="ml-2 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-700 mb-2">
                  Kỹ năng
                </label>
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="VD: Math, Physics"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addItem('skills', newSkill);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      onClick={() => addItem('skills', newSkill)}
                      variant="outline"
                    >
                      Thêm
                    </Button>
                  </div>
                  {formData.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeItem('skills', index)}
                            className="ml-2 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <RichContentEditor
                  value={bioBlocks}
                  onChange={setBioBlocks}
                  label="Giới thiệu"
                />
              </div>
            </CardContent>
          </Card>

          {/* Teaching Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin giảng dạy</CardTitle>
              <CardDescription>
                Địa điểm và thời gian có thể dạy
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-700 mb-2">
                  Địa điểm giảng dạy
                </label>
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <Input
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="VD: Hanoi, Ho Chi Minh City"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addItem('teaching_locations', newLocation);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      onClick={() => addItem('teaching_locations', newLocation)}
                      variant="outline"
                    >
                      Thêm
                    </Button>
                  </div>
                  {formData.teaching_locations.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.teaching_locations.map((location, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                        >
                          {location}
                          <button
                            type="button"
                            onClick={() => removeItem('teaching_locations', index)}
                            className="ml-2 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <TimeSlotPicker
                  value={formData.available_teaching_slots}
                  onChange={(slots) => setFormData({ ...formData, available_teaching_slots: slots })}
                  label="Thời gian có thể dạy"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Avatar */}
          <Card>
            <CardHeader>
              <CardTitle>Ảnh đại diện</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.avatar_url ? (
                  <div className="relative">
                    <img
                      src={formData.avatar_url}
                      alt="Avatar"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, avatar_url: '' })}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="w-full h-64 bg-blue-100 rounded-lg flex items-center justify-center">
                    <User className="w-24 h-24 text-blue-400" />
                  </div>
                )}
                <FileUploadDragDrop
                  uploadType="image"
                  accept="image/*"
                  maxSizeMB={5}
                  onUploadSuccess={(url) => handleAvatarUpload(url)}
                  onUploadError={(error) => toast.error(error)}
                >
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <Upload className="w-8 h-8 text-blue-400 mb-2" />
                    <p className="text-sm text-blue-600">Upload ảnh đại diện</p>
                  </div>
                </FileUploadDragDrop>
              </div>
            </CardContent>
          </Card>

          {/* Intro Video */}
          <Card>
            <CardHeader>
              <CardTitle>Video giới thiệu</CardTitle>
              <CardDescription>
                URL video giới thiệu (YouTube, Vimeo)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                value={formData.intro_video_url}
                onChange={(e) => setFormData({ ...formData, intro_video_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </CardContent>
          </Card>

          {/* Save Button */}
          <Card>
            <CardContent className="pt-6">
              <Button
                onClick={handleSave}
                className="w-full"
                disabled={saving}
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
