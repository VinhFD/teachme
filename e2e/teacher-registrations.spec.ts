import { test, expect } from '@playwright/test';
import { loginAsTeacher } from './helpers/auth';

test.describe('Quản lý đăng ký', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('danh sách đăng ký hiển thị học viên seed', async ({ page }) => {
    await page.goto('/dashboard/registrations');
    await expect(page.getByRole('heading', { name: 'Đăng ký', exact: true })).toBeVisible();
    await expect(page.getByText('Nguyễn Văn Học').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Toán học cơ bản - Lớp 10').first()).toBeVisible();
  });

  test('tìm kiếm đăng ký theo tên', async ({ page }) => {
    await page.goto('/dashboard/registrations');
    await page.getByPlaceholder('Tìm kiếm theo tên, SĐT, khóa học...').fill('Nguyễn Văn Học');
    await expect(page.getByText('Nguyễn Văn Học').first()).toBeVisible();
    await expect(page.getByText('Trần Thị Sinh')).not.toBeVisible();
  });

  test('tìm kiếm không có kết quả', async ({ page }) => {
    await page.goto('/dashboard/registrations');
    await page.getByPlaceholder('Tìm kiếm theo tên, SĐT, khóa học...').fill('xyz-khong-ton-tai-999');
    await expect(page.getByText('Không tìm thấy đăng ký nào')).toBeVisible();
  });
});
