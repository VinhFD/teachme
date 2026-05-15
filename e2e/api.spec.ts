import { test, expect } from '@playwright/test';
import { apiLogin, createStudyGroup, registerStudent, uniquePhone } from './helpers/api';
import { TEACHER } from './helpers/auth';

test.describe('API', () => {
  test('GET /api/categories', async ({ request }) => {
    const res = await request.get('/api/categories');
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(Array.isArray(data)).toBeTruthy();
    expect(data.length).toBeGreaterThan(0);
  });

  test('GET /api/courses?published=true', async ({ request }) => {
    const res = await request.get('/api/courses?published=true');
    expect(res.ok()).toBeTruthy();
    const courses = await res.json();
    expect(courses.length).toBeGreaterThan(0);
    expect(courses[0]).toHaveProperty('title');
  });

  test('GET /api/courses/course-1', async ({ request }) => {
    const res = await request.get('/api/courses/course-1');
    expect(res.ok()).toBeTruthy();
    const course = await res.json();
    expect(course.id).toBe('course-1');
    expect(course.title).toContain('Toán học');
  });

  test('GET /api/auth/me — chưa đăng nhập', async ({ request }) => {
    const res = await request.get('/api/auth/me');
    expect(res.status()).toBe(401);
  });

  test('POST /api/auth/login + GET /api/auth/me', async ({ request }) => {
    await apiLogin(request);
    const me = await request.get('/api/auth/me');
    expect(me.ok()).toBeTruthy();
    const body = await me.json();
    expect(body.user.email).toBe(TEACHER.email);
  });

  test('GET /api/dashboard/courses — yêu cầu auth', async ({ request }) => {
    const res = await request.get('/api/dashboard/courses');
    expect(res.status()).toBe(401);
  });

  test('GET /api/dashboard/courses — sau đăng nhập', async ({ request }) => {
    await apiLogin(request);
    const res = await request.get('/api/dashboard/courses');
    expect(res.ok()).toBeTruthy();
    const courses = await res.json();
    expect(Array.isArray(courses)).toBeTruthy();
    expect(courses.some((c: { id: string }) => c.id === 'course-1')).toBeTruthy();
  });

  test('GET /api/dashboard/courses/stats', async ({ request }) => {
    await apiLogin(request);
    const res = await request.get('/api/dashboard/courses/stats');
    expect(res.ok()).toBeTruthy();
    const stats = await res.json();
    expect(stats).toHaveProperty('total');
  });

  test('GET /api/dashboard/registrations', async ({ request }) => {
    await apiLogin(request);
    const res = await request.get('/api/dashboard/registrations');
    expect(res.ok()).toBeTruthy();
    const regs = await res.json();
    expect(Array.isArray(regs)).toBeTruthy();
    expect(regs.length).toBeGreaterThan(0);
  });

  test('GET /api/dashboard/profile', async ({ request }) => {
    await apiLogin(request);
    const res = await request.get('/api/dashboard/profile');
    expect(res.ok()).toBeTruthy();
    const profile = await res.json();
    expect(profile).toHaveProperty('name');
  });

  test('POST /api/registrations — đăng ký học viên', async ({ request }) => {
    const body = await registerStudent(request, {
      course_id: 'course-1',
      student_name: 'API Test Student',
      phone: uniquePhone(),
      student_location: 'Hà Nội',
    });
    expect(body.registration.access_token).toBeTruthy();
    expect(body.registration.learn_url).toMatch(/^\/learn\//);
  });

  test('GET /api/learn/[token]', async ({ request }) => {
    const reg = await registerStudent(request, {
      course_id: 'course-1',
      student_name: 'Learn API Student',
      phone: uniquePhone(),
      student_location: 'TP.HCM',
    });
    const token = reg.registration.access_token;
    const res = await request.get(`/api/learn/${token}`);
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(data.student_name).toBe('Learn API Student');
    expect(data.course.title).toBeTruthy();
    expect(data.progress).toHaveProperty('total');
  });

  test('POST study-groups + sessions + attendance', async ({ request }) => {
    const groupName = `E2E API Group ${Date.now()}`;
    const group = await createStudyGroup(request, 'course-1', groupName);

    const reg = await registerStudent(request, {
      course_id: 'course-1',
      study_group_id: group.id,
      student_name: 'E2E Attendance Student',
      phone: uniquePhone(),
      student_location: 'Hà Nội',
    });

    await apiLogin(request);
    const sessionsRes = await request.get(`/api/dashboard/study-groups/${group.id}/sessions`);
    expect(sessionsRes.ok()).toBeTruthy();
    const { sessions, registrations } = await sessionsRes.json();
    expect(sessions.length).toBeGreaterThan(0);

    const regId =
      registrations.find((r: { phone: string }) => r.phone === reg.registration.phone)?.id ||
      registrations[0]?.id;
    expect(regId).toBeTruthy();

    const attendanceRes = await request.put(
      `/api/dashboard/study-groups/${group.id}/sessions/1/attendance`,
      {
        data: {
          records: [{ registration_id: regId, status: 'present' }],
          mark_completed: true,
        },
      }
    );
    expect(attendanceRes.ok()).toBeTruthy();

    const learnRes = await request.get(`/api/learn/${reg.registration.access_token}`);
    const learnData = await learnRes.json();
    expect(learnData.progress.completed).toBeGreaterThanOrEqual(1);
  });

  test('POST /api/registrations — thiếu trường bắt buộc', async ({ request }) => {
    const res = await request.post('/api/registrations', {
      data: { course_id: 'course-1' },
    });
    expect(res.status()).toBe(400);
  });
});
