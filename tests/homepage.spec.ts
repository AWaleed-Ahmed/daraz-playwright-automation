import { test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Daraz.pk homepage', () => {
  test('homepage loads successfully', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.assertLoaded();
  });
});
