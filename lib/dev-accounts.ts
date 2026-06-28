import type { UserRole } from '@/shared/auth-roles';

export type DevAccountKey = 'teacher' | 'vinhvu';

export interface DevAccount {
  key: DevAccountKey;
  label: string;
  email: string;
  password: string;
  role: UserRole;
  description: string;
}

/** Tài khoản dev — chỉ dùng local, mật khẩu mặc định 1234 */
export const DEV_ACCOUNTS: Record<DevAccountKey, DevAccount> = {
  teacher: {
    key: 'teacher',
    label: 'Giáo viên',
    email: 'teacher@teachme.com',
    password: '1234',
    role: 'teacher',
    description: 'Dashboard, lớp học, buổi học, video call',
  },
  vinhvu: {
    key: 'vinhvu',
    label: 'Học viên Vinh',
    email: 'vinhvu.coder@gmail.com',
    password: '1234',
    role: 'student',
    description: 'Trang học viên, đăng ký khóa, vào lớp online',
  },
};

export function isDevQuickLoginEnabled(): boolean {
  return process.env.NODE_ENV !== 'production';
}
