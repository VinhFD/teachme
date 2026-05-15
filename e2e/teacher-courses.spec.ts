import { test, expect } from '@playwright/test';
import { loginAsTeacher } from './helpers/auth';

test.describe('Quản lý khóa học', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('danh sách khóa học', async ({ page }) => {
    await page.goto('/dashboard/courses');
    await expect(page.getByRole('heading', { name: 'Khóa học' })).toBeVisible();
    await expect(page.getByText('Toán học cơ bản - Lớp 10')).toBeVisible();
  });

  test('form tạo khóa — số buổi động', async ({ page }) => {
    await page.goto('/dashboard/courses/new');
    await expect(page.locator('#session_count')).toBeVisible();
    await page.locator('#session_count').fill('12');
    await expect(page.getByText('Giáo trình chi tiết (12 buổi)')).toBeVisible();
  });

  test('tạo khóa học mới', async ({ page }) => {
    const title = `E2E Khóa ${Date.now()}`;
    await page.goto('/dashboard/courses/new');
    await page.locator('#title').fill(title);
    await page.locator('#category_id').selectOption({ index: 1 });
    await page.locator('#session_count').fill('8');
    await page.getByRole('button', { name: 'Lưu khóa học' }).click();
    await expect(page).toHaveURL(/\/dashboard\/courses$/, { timeout: 20_000 });
    await expect(page.getByText(title)).toBeVisible();
  });

  test('sửa khóa học — đổi số buổi', async ({ page }) => {
    await page.goto('/dashboard/courses/course-1/edit');
    await expect(page.getByRole('heading', { name: 'Chỉnh sửa khóa học' })).toBeVisible({
      timeout: 15_000,
    });

    await page.locator('#session_count').fill('10');
    await expect(page.getByText('Giáo trình chi tiết (10 buổi)')).toBeVisible();
    await page.getByRole('button', { name: 'Lưu thay đổi' }).click();
    await expect(page.locator('#session_count')).toHaveValue('10');

    await page.locator('#session_count').fill('24');
    await expect(page.getByText('Giáo trình chi tiết (24 buổi)')).toBeVisible();
    await page.getByRole('button', { name: 'Lưu thay đổi' }).click();
    await expect(page.locator('#session_count')).toHaveValue('24');
  });

  test('trang quản lý nhóm học của khóa', async ({ page }) => {
    await page.goto('/dashboard/courses/course-1/groups');
    await expect(page.getByText(/Nhóm học|nhóm/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test('xuất bản / ẩn khóa học (toggle)', async ({ page }) => {
    await page.goto('/dashboard/courses');
    const row = page.locator('tr').filter({ hasText: 'Toán học cơ bản - Lớp 10' });
    const publishBtn = row.getByTitle(/Ẩn|Xuất bản/);
    const wasPublished = await row.getByText('Đã xuất bản').isVisible();

    await publishBtn.click();
    if (wasPublished) {
      await expect(row.getByText('Bản nháp')).toBeVisible({ timeout: 10_000 });
    } else {
      await expect(row.getByText('Đã xuất bản')).toBeVisible({ timeout: 10_000 });
    }

    await publishBtn.click();
    if (wasPublished) {
      await expect(row.getByText('Đã xuất bản')).toBeVisible({ timeout: 10_000 });
    } else {
      await expect(row.getByText('Bản nháp')).toBeVisible({ timeout: 10_000 });
    }

    // Khôi phục trạng thái xuất bản cho các test trang công khai
    if (wasPublished && (await row.getByText('Bản nháp').isVisible())) {
      await publishBtn.click();
    }
    if (!wasPublished && (await row.getByText('Đã xuất bản').isVisible())) {
      await publishBtn.click();
    }
  });
});
