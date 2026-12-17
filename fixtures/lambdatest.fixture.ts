import { test as base, chromium } from '@playwright/test';

// LT_CLOUD=true (set in hyperExecute.yaml) runs each test on a LambdaTest cloud browser.
// Without it, tests use the normal local Playwright browser.
const useCloud = process.env.LT_CLOUD === 'true';

const playwrightVersion: string = require('@playwright/test/package.json').version;

export const test = useCloud
  ? base.extend({
      page: async ({}, use, testInfo) => {
        const user = process.env.LT_USERNAME;
        const accessKey = process.env.LT_ACCESS_KEY;
        if (!user || !accessKey) {
          throw new Error('LT_CLOUD is true but LT_USERNAME / LT_ACCESS_KEY are not set.');
        }

        const capabilities = {
          browserName: 'Chrome',
          browserVersion: 'latest',
          'LT:Options': {
            platform: 'Windows 11',
            build: process.env.LT_BUILD_NAME || 'playwright_proj_01',
            name: testInfo.titlePath.slice(1).join(' › '),
            user,
            accessKey,
            network: true,
            video: true,
            console: true,
            playwrightClientVersion: playwrightVersion,
          },
        };

        const browser = await chromium.connect(
          `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`,
        );
        const context = await browser.newContext();
        const page = await context.newPage();

        await use(page);

        // Report the test result to the LambdaTest session.
        const status = testInfo.status === testInfo.expectedStatus ? 'passed' : 'failed';
        const remark = (testInfo.error?.message ?? '').slice(0, 250);
        try {
          await page.evaluate(
            () => {},
            `lambdatest_action: ${JSON.stringify({ action: 'setTestStatus', arguments: { status, remark } })}`,
          );
        } catch {
          // Page may already be gone; the session still ends below.
        }
        await browser.close();
      },
    })
  : base;

export { expect } from '@playwright/test';
