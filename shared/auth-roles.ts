export type UserRole = 'teacher' | 'admin' | 'student';

export function getHomePath(role: string): string {
  if (role === 'student') return '/student';
  if (role === 'admin' || role === 'teacher') return '/dashboard';
  return '/';
}

export function isStudent(role: string) {
  return role === 'student';
}

export function isTeacherOrAdmin(role: string) {
  return role === 'teacher' || role === 'admin';
}
