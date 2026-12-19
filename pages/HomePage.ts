import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Daraz.pk homepage.
 */
export class HomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // #q is Daraz's stable search input id (used across the whole site).
    this.searchInput = page.locator('#q');
    this.searchButton = page.locator('button[type="submit"], a:has-text("SEARCH")').first();
  }

  async goto() {
    await this.page.goto('/');
  }

  async assertLoaded() {
    await expect(this.page).toHaveTitle(/Daraz\.pk/i);
    await expect(this.searchInput).toBeVisible();
  }

  /**
   * Type a keyword into the search bar and submit it (press Enter),
   * which is how the real search box on Daraz is normally driven.
   */
  async searchFor(keyword: string) {
    await this.searchInput.click();
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
    await this.page.waitForURL(/\/catalog\/\?.*q=/i, { timeout: 30_000 });
  }
}
