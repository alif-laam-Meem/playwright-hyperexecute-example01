import { test, expect } from '../lambdatest.fixture';


test('Demo', async ({page}) => {

    await page.goto('https://www.amazon.com/');
    await expect(page).toHaveTitle(/Amazon/);

});