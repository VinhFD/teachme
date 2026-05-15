import { APIRequestContext, expect } from '@playwright/test';
import { TEACHER } from './auth';

export async function apiLogin(request: APIRequestContext) {
  const res = await request.post('/api/auth/login', {
    data: { email: TEACHER.email, password: TEACHER.password },
  });
  expect(res.ok()).toBeTruthy();
  return res;
}

export async function createStudyGroup(
  request: APIRequestContext,
  courseId: string,
  name: string
) {
  await apiLogin(request);
  const res = await request.post(`/api/dashboard/courses/${courseId}/study-groups`, {
    data: {
      name,
      location: 'Hà Nội',
      schedule_slots: ['Thứ 2 9:00-11:00'],
      is_open: true,
    },
  });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

export async function registerStudent(
  request: APIRequestContext,
  data: {
    course_id: string;
    study_group_id?: string;
    student_name: string;
    phone: string;
    student_location: string;
  }
) {
  const res = await request.post('/api/registrations', { data });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

export function uniquePhone() {
  const suffix = String(Date.now()).slice(-8);
  return `09${suffix}`;
}
