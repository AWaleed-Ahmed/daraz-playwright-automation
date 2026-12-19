import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for a Daraz.pk product details page
 * (https://www.daraz.pk/products/...).
 */
export class ProductDetailsPage {
  readonly page: Page;
  readonly title: Locator;
  readonly freeShippingIndicator: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('h1').first();
    // Covers the label's known wordings ("Free Shipping" / "Free Delivery").
    this.freeShippingIndicator = page.getByText(/free shipping|free delivery/i).first();
  }

  async assertLoaded() {
    await expect(this.page).toHaveURL(/\/products\//i);
    await expect(this.title).toBeVisible({ timeout: 20_000 });
    await expect(this.title).not.toHaveText('');
  }

  async getTitle(): Promise<string> {
    return (await this.title.textContent())?.trim() ?? '';
  }

  /**
   * "Free Shipping" is only shown on some listings (seller/promotion
   * dependent), so this returns whether it is present instead of asserting
   * it unconditionally — the caller decides what to assert ("visible if
   * available", per the task).
   */
  async isFreeShippingVisible(): Promise<boolean> {
    return (await this.freeShippingIndicator.count()) > 0;
  }
}
