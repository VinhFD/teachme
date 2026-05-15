import { test, expect } from '@playwright/test';

test.describe('Trang công khai', () => {
  test('trang chủ — hero, tìm kiếm, khóa học', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Học tập mọi lúc, mọi nơi' })
    ).toBeVisible();
    await expect(page.getByPlaceholder('Tìm kiếm khóa học...')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Toán học cơ bản - Lớp 10' })
    ).toBeVisible({ timeout: 20_000 });
  });

  test('trang chủ — tìm kiếm khóa học', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Tìm kiếm khóa học...').fill('JavaScript');
    await expect(
      page.getByRole('heading', { name: /Lập trình JavaScript/i })
    ).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('heading', { name: 'Toán học cơ bản - Lớp 10' })).not.toBeVisible();
  });

  test('trang danh mục', async ({ page }) => {
    await page.goto('/categories');
    await expect(page.getByRole('heading', { name: 'Danh mục khóa học' })).toBeVisible();
    await expect(page.getByText('Khoa học & Toán học')).toBeVisible({ timeout: 15_000 });
  });

  test('trang about-us', async ({ page }) => {
    await page.goto('/about-us');
    await expect(page).toHaveURL(/\/about-us/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('chi tiết khóa học + modal giáo trình', async ({ page }) => {
    await page.goto('/course/course-1');
    await expect(page.getByRole('heading', { name: 'Toán học cơ bản - Lớp 10' })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole('heading', { name: 'Đăng ký khóa học' })).toBeVisible();

    await page.getByRole('button', { name: 'Xem nội dung khóa học' }).click();
    await expect(page.getByText(/Giáo trình chi tiết \d+ buổi/)).toBeVisible();
    await page.getByRole('button', { name: 'Đóng' }).click();
  });

  test('GET /api/courses/course-1/study-groups', async ({ request }) => {
    const res = await request.get('/api/courses/course-1/study-groups');
    expect(res.ok()).toBeTruthy();
    expect(Array.isArray(await res.json())).toBeTruthy();
  });
});
