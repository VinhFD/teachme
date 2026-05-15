import { test, expect } from '@playwright/test';
import { loginAsTeacher } from './helpers/auth';

test.describe('Dashboard tổng quan', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('trang tổng quan hiển thị thống kê', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Tổng quan' })).toBeVisible();
    await expect(page.getByText('Tổng khóa học')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Tổng đăng ký')).toBeVisible();
  });

  test('điều hướng sidebar — khóa học, đăng ký, hồ sơ', async ({ page }) => {
    await page.goto('/dashboard');
    await page.locator('aside nav').getByRole('link', { name: 'Khóa học', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/courses/);
    await expect(page.getByRole('heading', { name: 'Khóa học', exact: true })).toBeVisible();

    await page.locator('aside nav').getByRole('link', { name: 'Đăng ký', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/registrations/);
    await expect(page.getByRole('heading', { name: 'Đăng ký', exact: true })).toBeVisible();

    await page.locator('aside nav').getByRole('link', { name: 'Hồ sơ', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/profile/);
    await expect(page.getByRole('heading', { name: 'Hồ sơ giảng viên' })).toBeVisible();
  });
});
