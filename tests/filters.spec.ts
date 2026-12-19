import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';

test.describe('Search result filters', () => {
  test.beforeEach(async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.searchFor('electronics');
  });

  test('applying a price filter (500-5000 PKR) updates the results', async ({ page }) => {
    const results = new SearchResultsPage(page);
    await results.assertResultsDisplayed();

    await results.applyPriceFilter(500, 5000);

    // URL reflects the applied range, and the results panel is still populated.
    await expect(page).toHaveURL(/price=500-5000/);
    const count = await results.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('applying a brand filter updates the results', async ({ page }) => {
    const results = new SearchResultsPage(page);
    await results.assertResultsDisplayed();

    const startUrl = page.url();
    const brandName = await results.applyFirstBrandFilter();

    expect(brandName.length).toBeGreaterThan(0);
    // Selecting a brand takes the shopper to that brand's own filtered result set.
    await expect(page).not.toHaveURL(startUrl);

    const count = await results.getProductCount();
    expect(count).toBeGreaterThan(0);
  });
});
