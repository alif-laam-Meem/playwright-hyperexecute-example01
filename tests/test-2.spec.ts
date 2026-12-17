import { test, expect } from '../fixtures/lambdatest.fixture';


test('Amazon Title', async ({page}) => {

    await page.goto('https://www.amazon.com/');
    await expect(page).toHaveTitle(/Amazon/);

});