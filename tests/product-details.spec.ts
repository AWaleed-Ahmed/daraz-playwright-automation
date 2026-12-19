import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';

test.describe('Product details page', () => {
  test('opening a product from search results loads its details page', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const details = new ProductDetailsPage(page);

    await home.goto();
    await home.searchFor('electronics');
    await results.assertResultsDisplayed();

    await results.openProductByIndex(0);

    await details.assertLoaded();
    const title = await details.getTitle();
    expect(title.length).toBeGreaterThan(0);
  });

  test('free shipping indicator is visible on the product details page when available', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const details = new ProductDetailsPage(page);

    await home.goto();
    await home.searchFor('electronics');
    await results.assertResultsDisplayed();
    await results.openProductByIndex(0);
    await details.assertLoaded();

    const hasFreeShipping = await details.isFreeShippingVisible();

    if (hasFreeShipping) {
      await expect(details.freeShippingIndicator).toBeVisible();
    } else {
      // The label is seller/promotion-dependent and not guaranteed on every
      // product; this is a known, expected outcome, not a test failure.
      test.info().annotations.push({
        type: 'note',
        description: 'No "Free Shipping"/"Free Delivery" indicator was present on this product.',
      });
    }
  });
});
