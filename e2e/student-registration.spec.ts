import { test, expect } from '@playwright/test';
import { uniquePhone } from './helpers/api';

test.describe('Đăng ký học viên (công khai)', () => {
  test('form đăng ký khóa học trên trang chi tiết', async ({ page }) => {
    await page.goto('/course/course-1');
    await expect(page.getByRole('heading', { name: 'Đăng ký khóa học' })).toBeVisible({
      timeout: 15_000,
    });

    const openGroup = page.locator('input[name="study_group"]:not(:disabled)').first();
    if (await openGroup.count()) {
      await openGroup.check({ force: true });
    }

    const phone = uniquePhone();
    await page.locator('#student_name').fill('E2E Form Student');
    await page.locator('#phone').fill(phone);
    await page.locator('#student_location').fill('Hà Nội');
    await page.getByRole('button', { name: 'Đăng ký ngay' }).click();

    await expect(page.getByRole('heading', { name: 'Đăng ký thành công!' })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole('link', { name: /Vào trang học tập/i })).toBeVisible();
  });
});
