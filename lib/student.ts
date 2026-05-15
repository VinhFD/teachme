import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function getStudentProfile(userId: string) {
  return prisma.studentProfile.findUnique({
    where: { user_id: userId },
  });
}

export async function requireStudent() {
  const payload = await getCurrentUser();
  if (!payload || payload.role !== 'student') {
    return null;
  }
  const profile = await getStudentProfile(payload.userId);
  if (!profile) return null;
  return { user: payload, profile };
}

/** Gắn các đăng ký cũ (cùng SĐT) vào tài khoản học sinh mới */
export async function linkRegistrationsByPhone(userId: string, phone: string) {
  const clean = phone.replace(/\s+/g, '');
  await prisma.registration.updateMany({
    where: { phone: clean, user_id: null },
    data: { user_id: userId },
  });
}
