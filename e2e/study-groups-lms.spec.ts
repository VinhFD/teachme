import { test, expect } from '@playwright/test';
import { loginAsTeacher } from './helpers/auth';
import { registerStudent, uniquePhone } from './helpers/api';

test.describe('Nhóm học & LMS', () => {
  test.describe.configure({ mode: 'serial' });

  const groupName = `E2E Nhóm ${Date.now()}`;

  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('tạo nhóm học trên trang sửa khóa', async ({ page }) => {
    await page.goto('/dashboard/courses/course-1/edit');
    await page.getByPlaceholder('Tên nhóm (VD: Nhóm Hà Nội - tối)').fill(groupName);
    await page.getByPlaceholder('Địa điểm học').fill('Hà Nội - Cầu Giấy');
    await page.getByRole('button', { name: 'Thêm nhóm học' }).click();
    await expect(page.getByText(groupName)).toBeVisible({ timeout: 15_000 });
  });

  test('trang LMS — điểm danh buổi 1', async ({ page }) => {
    await page.goto('/dashboard/courses/course-1/edit');
    const sessionsLink = page.getByRole('link', { name: 'Buổi học' }).first();
    await expect(sessionsLink).toBeVisible({ timeout: 10_000 });
    const href = await sessionsLink.getAttribute('href');
    expect(href).toMatch(/\/sessions$/);

    await page.goto(href!);
    await expect(page.getByText('Quản lý buổi học')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Điểm danh — Buổi 1')).toBeVisible();

    const studentRows = page.locator('tbody tr');
    const count = await studentRows.count();
    if (count > 0) {
      await studentRows.first().locator('select').selectOption('present');
    }

    await page.getByPlaceholder('Ghi chú buổi học').fill('E2E: Buổi 1 hoàn thành');
    await page.getByRole('button', { name: /Hoàn thành buổi 1/ }).click();
    await expect(page.getByText('Đã hoàn thành buổi học')).toBeVisible({ timeout: 10_000 });
  });

  test('học viên đăng ký qua UI + vào portal học tập', async ({ page, request }) => {
    await page.goto('/dashboard/courses/course-1/edit');
    const sessionsHref = await page.getByRole('link', { name: 'Buổi học' }).first().getAttribute('href');
    const groupId = sessionsHref?.split('/').filter(Boolean).slice(-2)[0] || '';

    const phone = uniquePhone();
    const reg = await registerStudent(request, {
      course_id: 'course-1',
      study_group_id: groupId,
      student_name: 'E2E Portal Student',
      phone,
      student_location: 'Hà Nội',
    });

    await page.goto(reg.registration.learn_url);
    await expect(page.getByText('Tiến độ học tập')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('E2E Portal Student')).toBeVisible();
    await expect(page.getByText('Toán học cơ bản - Lớp 10')).toBeVisible();
  });
});
