import { type Locator, type Page } from '@playwright/test';

export class AmazonHomePage {
  readonly searchBox: Locator;

  constructor(private readonly page: Page) {
    this.searchBox = page.getByRole('searchbox', { name: 'Search Amazon' });
  }

  // Opens amazon.com and gets past the "Check the box to continue" screen if it appears.
  // Amazon can show that screen again later (e.g. after opening a product), so a locator
  // handler is registered too: Playwright runs it whenever the screen blocks an action.
  async goto(): Promise<void> {
    const humanCheck = this.page.getByText(/Check the box to continue/i);
    await this.page.addLocatorHandler(humanCheck, () => this.solveHumanCheck());

    await this.page.goto('https://www.amazon.com/');
    // Handlers only fire before actions; a test that just reads the page needs this explicit check.
    const shown = await humanCheck
      .waitFor({ state: 'visible', timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (shown) await this.solveHumanCheck();
  }

  // Ticks "I am human" and clicks "Continue shopping".
  private async solveHumanCheck(): Promise<void> {
    await this.page.getByRole('checkbox', { name: /I am human/i }).check();
    await this.page.getByRole('button', { name: /Continue shopping/i }).click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
