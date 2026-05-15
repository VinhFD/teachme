import { Page, expect } from '@playwright/test';

export const TEACHER = {
  email: 'teacher@teachme.com',
  password: '1234',
};

export const ADMIN = {
  email: 'admin@teachme.com',
  password: '1234',
};

export async function loginAsTeacher(page: Page) {
  await page.goto('/login');
  await expect(page.locator('#email')).toBeVisible({ timeout: 20_000 });
  await page.locator('#email').fill(TEACHER.email);
  await page.locator('#password').fill(TEACHER.password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
}

export async function logout(page: Page) {
  await page.request.post('/api/auth/logout');
  await page.goto('/login');
  await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
}
