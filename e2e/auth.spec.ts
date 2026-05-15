import { test, expect } from '@playwright/test';
import { loginAsTeacher, logout, TEACHER } from './helpers/auth';

test.describe('Xác thực', () => {
  test('đăng nhập giáo viên thành công', async ({ page }) => {
    await loginAsTeacher(page);
    await expect(page.getByRole('heading', { name: 'Tổng quan' })).toBeVisible();
  });

  test('đăng nhập sai mật khẩu', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#email').fill(TEACHER.email);
    await page.locator('#password').fill('wrong-password');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page.getByText(/thất bại|Invalid email or password/i)).toBeVisible({
      timeout: 10_000,
    });
    await expect(page).toHaveURL(/\/login/);
  });

  test('dashboard yêu cầu đăng nhập', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('/dashboard/courses');
    await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
    await context.close();
  });

  test('đăng ký tài khoản giáo viên mới', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const email = `e2e-${Date.now()}@teachme.test`;

    await page.goto('/register');
    await page.locator('#email').fill(email);
    await page.locator('#password').fill('123456');
    await page.locator('#confirmPassword').fill('123456');
    await page.getByRole('button', { name: 'Đăng ký' }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 20_000 });
    await context.close();
  });

  test('đăng xuất', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#email').fill(TEACHER.email);
    await page.locator('#password').fill(TEACHER.password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 20_000 });
    await logout(page);
  });
});
