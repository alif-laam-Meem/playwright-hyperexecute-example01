// Page Object Model version of test-1.spec.ts.
// AmazonHomePage.goto() also handles the "Check the box to continue" screen.
import { type Locator } from '@playwright/test';
import { test, expect } from '../fixtures/lambdatest.fixture';
import { AmazonHomePage } from '../pages/amazon-home.page';

test.describe('Amazon Search (POM)', () => {

  let search: Locator;

  test.beforeEach(async ({ page }) => {
    const amazon = new AmazonHomePage(page);
    await amazon.goto();
    search = amazon.searchBox;
  });

  test('Search iPhone', async ({ page }) => {

   await search.fill('iPhone 17 pro max');
   await page.getByRole('button', { name: 'Go', exact: true }).click();

   // scope to organic search results (stable data attribute), not an anonymous carousel id
   const results = page.locator('[data-component-type="s-search-result"]');
   const product = results.getByRole('link', { name: /iPhone 17 Pro Max/i }).first();
   const productName = (await product.innerText()).trim();
   await product.click();


   await page.getByRole('button', { name: 'Add to cart', exact: true }).click();

   // Optional upsell dialog (protection plan) – dismiss if shown
   const noThanks = page.getByRole('button', { name: 'No thanks' });
   if (await noThanks.isVisible({ timeout: 3000 }).catch(() => false)) await noThanks.click();

   // keep scoped form (stable id), or simplify:
   await page.getByRole('link', { name: 'Go to Cart' }).first().click();

   // Assert the item actually added, not a loose substring
   await expect(page.getByRole('link', { name: productName }).first()).toBeVisible();
  });


  test('Search Apple Watch', async ({ page }) => {

   await search.fill('apple watch');
   await page.getByRole('button', { name: 'Go', exact: true }).click();

   const results = page.locator('[data-component-type="s-search-result"]');
   const product = results.getByRole('heading', { name: /Watch Series 12 GPS/i }).first();
   const productName = (await product.innerText()).trim();
   await product.click();

   await page.getByRole('button', { name: 'Add to cart', exact: true }).click();

   // Optional upsell dialog (protection plan) – dismiss if shown
   const noThanks = page.getByRole('button', { name: 'No thanks' });
   if (await noThanks.isVisible({ timeout: 3000 }).catch(() => false)) await noThanks.click();

   // keep scoped form (stable id), or simplify:
   await page.getByRole('link', { name: 'Go to Cart' }).first().click();

   // Assert the item actually added, not a loose substring
   await expect(page.getByRole('link', { name: productName }).first()).toBeVisible();
  });
});
