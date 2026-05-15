import { test, expect } from '@playwright/test';
import { loginAsTeacher } from './helpers/auth';

test.describe('Hồ sơ giáo viên', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTeacher(page);
  });

  test('xem và cập nhật hồ sơ', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await expect(page.getByRole('heading', { name: 'Hồ sơ giảng viên' })).toBeVisible();

    const nameInput = page.locator('#name');
    const original = await nameInput.inputValue();
    const updated = `E2E Teacher ${Date.now()}`;

    await nameInput.fill(updated);
    await page.getByRole('button', { name: 'Lưu hồ sơ' }).click();
    await expect(page.getByText(/thành công|đã lưu/i)).toBeVisible({ timeout: 10_000 });

    await page.reload();
    await expect(nameInput).toHaveValue(updated);

    if (original) {
      await nameInput.fill(original);
      await page.getByRole('button', { name: 'Lưu hồ sơ' }).click();
    }
  });

  test('thêm ngôn ngữ và kỹ năng', async ({ page }) => {
    await page.goto('/dashboard/profile');
    const langRow = page.locator('label', { hasText: 'Ngôn ngữ' }).locator('..');
    await langRow.getByPlaceholder('VD: Vietnamese').fill('E2E-Lang');
    await langRow.getByRole('button', { name: 'Thêm' }).click();
    await expect(page.getByText('E2E-Lang')).toBeVisible({ timeout: 10_000 });
  });
});
