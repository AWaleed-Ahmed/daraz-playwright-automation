import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';

test.describe('Product search', () => {
  test('searching "electronics" shows search results with products', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);

    await home.goto();
    await home.searchFor('electronics');

    await results.assertResultsDisplayed();

    const count = await results.getProductCount();
    expect(count).toBeGreaterThan(0);
  });
});
