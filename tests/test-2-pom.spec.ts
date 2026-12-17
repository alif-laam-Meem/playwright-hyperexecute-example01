// Page Object Model version of test-2.spec.ts.
// AmazonHomePage.goto() also handles the "Check the box to continue" screen.
import { test, expect } from '../fixtures/lambdatest.fixture';
import { AmazonHomePage } from '../pages/amazon-home.page';


test('Amazon Title (POM)', async ({page}) => {

    await new AmazonHomePage(page).goto();
    await expect(page).toHaveTitle(/Amazon/);

});
