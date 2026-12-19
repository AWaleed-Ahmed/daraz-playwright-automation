import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Daraz.pk search/catalog results page
 * (https://www.daraz.pk/catalog/?q=...).
 */
export class SearchResultsPage {
  readonly page: Page;
  readonly productCards: Locator;
  readonly priceMinInput: Locator;
  readonly priceMaxInput: Locator;
  readonly priceApplyButton: Locator;
  readonly brandFilterHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    // data-qa-locator="product-item" is Daraz's own semantic attribute for result cards.
    this.productCards = page.locator('[data-qa-locator="product-item"]');
    this.priceMinInput = page.locator('input[placeholder="Min"]');
    this.priceMaxInput = page.locator('input[placeholder="Max"]');
    // The price range "apply" control is the single button rendered right after the Max input.
    this.priceApplyButton = this.priceMaxInput.locator('xpath=following-sibling::button[1]');
    // The left-hand "Brand" refine panel heading (exact text, no descendants).
    this.brandFilterHeading = page.locator('xpath=//div[normalize-space(text())="Brand"]');
  }

  async assertResultsDisplayed() {
    await expect(this.page).toHaveURL(/\/catalog\/\?.*q=/i);
    await expect(this.productCards.first()).toBeVisible({ timeout: 20_000 });
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  /**
   * Apply a price range filter (e.g. 500 to 5000 PKR) using the sidebar's
   * Min/Max inputs and its apply (arrow) button, then wait for the page to
   * reflect the filter in its URL (?price=min-max).
   */
  async applyPriceFilter(min: number, max: number) {
    await this.priceMinInput.fill(String(min));
    await this.priceMaxInput.fill(String(max));
    await this.priceApplyButton.click();
    await this.page.waitForURL(new RegExp(`price=${min}-${max}`), { timeout: 15_000 });
  }

  /**
   * Apply a brand filter by clicking the first brand/seller entry in the
   * "Brand" refine panel. On Daraz's current search UI this is a list of
   * matching brand stores: clicking one navigates to that brand's filtered
   * storefront (its own set of matching products), which is how "filtering
   * by brand" is actually exposed on this page today.
   */
  async applyFirstBrandFilter(): Promise<string> {
    const brandGroup = this.brandFilterHeading.locator('xpath=parent::div');
    const firstBrandOption = brandGroup.locator('label.ant-checkbox-wrapper, a').first();
    await firstBrandOption.scrollIntoViewIfNeeded();
    const brandName = (await firstBrandOption.textContent())?.trim() ?? '';
    const startUrl = this.page.url();
    await Promise.all([
      this.page.waitForURL((url) => url.toString() !== startUrl, { timeout: 15_000 }),
      firstBrandOption.click(),
    ]);
    return brandName;
  }

  async openProductByIndex(index: number) {
    await this.productCards.nth(index).locator('a').first().click();
  }
}
