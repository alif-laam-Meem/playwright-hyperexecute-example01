# Playwright on HyperExecute: example

Playwright Test suite that runs on [LambdaTest HyperExecute](https://www.lambdatest.com/hyperexecute). The suite is split across parallel Windows machines, and each test runs in a LambdaTest cloud Chrome browser. The same tests also run locally with a normal Playwright browser.

## Framework

| | |
|---|---|
| Test runner | [Playwright Test](https://playwright.dev/docs/intro) (`@playwright/test` 1.65) |
| Language | TypeScript (compiled by Playwright, so there is no `tsconfig.json`) |
| Design pattern | Page Object Model (POM) |
| Test setup | Custom fixture built with `test.extend()` |
| Browsers | Local Chromium, or LambdaTest cloud Chrome on Windows 11 |
| Execution | Local, GitHub Actions, and LambdaTest HyperExecute (autosplit) |
| Reports | Playwright HTML report; traces when a failed test is retried |

### Folder structure

Each folder has one job:

| Path | Layer | What it holds |
|---|---|---|
| `pages/` | Page objects | One class per page with its locators and actions. `amazon-home.page.ts` opens Amazon and gets past its "Check the box to continue" bot check. |
| `fixtures/` | Fixtures | `lambdatest.fixture.ts` replaces Playwright's `page` with a LambdaTest cloud browser when `LT_CLOUD=true`, and reports each test's pass/fail to its LambdaTest session. |
| `tests/` | Test specs | Tests written with page objects (`*-pom.spec.ts`), plus the earlier versions without them (`test-1`, `test-2`) and a playwright.dev example. |
| `scripts/` | CI scripts | `discover-tests.js` prints one spec file per line, so HyperExecute can split the suite. Nothing in the tests imports it. |
| `playwright.config.ts` | Config | Test folder, Chromium project, retries on CI, trace, HTML report |
| `hyperExecute.yaml` | Config | HyperExecute job: setup, caching, test discovery, autosplit, reports |
| `.github/workflows/playwright.yml` | CI | GitHub Actions run with a local browser |
| `test-results/`, `playwright-report/` | Output | Created when tests run (traces, screenshots, HTML report). Not committed. |

### Folders to add as the framework grows

These folders aren't in the repo yet. A project with one page and no login doesn't need them. Add each one when there's real code to put in it, not ahead of time.

| Folder | What it would hold | Add it when |
|---|---|---|
| `components/` | Reusable UI pieces that appear on many pages, such as the header, navigation menu, modals, dropdowns and footer. Page objects use them, for example `this.header = new Header(page)`. | The same part of the page (such as Amazon's search bar or cart icon) is needed in more than one page object. |
| `helpers/` | Functions for a specific job: calling an API, creating test data, handling files, managing sessions. | Tests need to set up data or call an API, for example to empty the cart before a test. |
| `utils/` | General-purpose code: constants, enums, custom types, small reusable functions such as formatting a price or building a random string. | The same constant or small function is copied into more than one file. |
| `lib/` | Shared services the whole framework uses: logging, error handling, storage. | The framework needs a common logger or one way to handle and report errors. |
| `data/` | Test data kept out of the code: JSON files, API payloads, mock responses, settings per environment (dev, staging, prod). | Tests need several sets of input (such as a list of search terms) or must run against more than one environment. |
| `playwright/.auth/` | Saved login state (cookies and storage) from Playwright's `storageState`, so tests start already signed in instead of logging in every time. It's already listed in `.gitignore`, because it holds session data. | Tests need a signed-in user. |

### How the layers work together

```
tests/test-1-pom.spec.ts     test steps and assertions
        │ uses
pages/amazon-home.page.ts    locators and page actions
        │ uses the page from
fixtures/lambdatest.fixture  local browser, or LambdaTest cloud browser
```

- **Tests don't depend on how a page is built.** A test calls `amazon.goto()` and uses `amazon.searchBox`. If Amazon's page changes, only the page object needs updating.
- **Tests don't depend on where the browser runs.** Tests import `test` from the fixture, so the same spec runs locally or in the cloud. Only the `LT_CLOUD` setting changes.
- **Every test starts clean.** Each test gets a new browser from the fixture, and `beforeEach` opens the page again.
- **Unexpected screens are handled in one place.** The page object registers `page.addLocatorHandler`, so Amazon's bot check is cleared whenever it appears during a test, not only at the start.
- **Locators use roles and labels** (`getByRole`, `getByText`), as Playwright recommends, instead of CSS selectors.

## Prerequisites

- Node.js 20 or newer (Playwright 1.65 does not support Node 18)
- A LambdaTest account: username and access key from your [LambdaTest profile](https://accounts.lambdatest.com/security)
- The HyperExecute CLI for your OS:
  [Windows](https://downloads.lambdatest.com/hyperexecute/windows/hyperexecute.exe) ·
  [macOS](https://downloads.lambdatest.com/hyperexecute/darwin/hyperexecute) ·
  [Linux](https://downloads.lambdatest.com/hyperexecute/linux/hyperexecute)
  Put it in the project root. `.gitignore` already keeps the binary out of git.

```bash
npm ci
```

## Run the tests

### 1. Locally, with a local browser

```bash
npx playwright install chromium
npx playwright test
npx playwright show-report
```

### 2. Locally, with LambdaTest cloud browsers

Set your credentials and turn on cloud mode. Each test then opens a session on LambdaTest (Chrome latest, Windows 11), with video, console and network logs.

```bash
# bash / Git Bash
export LT_USERNAME=<your-username>
export LT_ACCESS_KEY=<your-access-key>
LT_CLOUD=true npx playwright test
```

```powershell
# PowerShell
$env:LT_USERNAME="<your-username>"; $env:LT_ACCESS_KEY="<your-access-key>"
$env:LT_CLOUD="true"; npx playwright test
```

Results appear on the [LambdaTest Automation dashboard](https://automation.lambdatest.com/) under the build name in `LT_BUILD_NAME` (default `playwright_proj_01`).

### 3. On HyperExecute

```bash
./hyperexecute --user <your-username> --key <your-access-key> --config hyperExecute.yaml
```

On Windows, use `hyperexecute.exe`. The CLI uploads the project and prints a link to the job on the [HyperExecute dashboard](https://hyperexecute.lambdatest.com/).

## How the HyperExecute job works

1. **Pre steps:** `npm ci` installs dependencies. `node_modules` is cached using `package-lock.json` as the key, so later runs are faster.
2. **Test discovery:** `node scripts/discover-tests.js` lists the `tests/*.spec.ts` files.
3. **Autosplit:** the files are shared out across `concurrency: 5` Windows machines. Each file runs with `npx playwright test $test`.
4. **Cloud browser:** `LT_CLOUD=true` (set in the YAML `env`) makes `fixtures/lambdatest.fixture.ts` connect each test to a LambdaTest Chrome browser. The test result is sent to that session, so each scenario shows as passed or failed in HyperExecute.
5. **Report:** the Playwright HTML report in `playwright-report/` is attached to the job.

## Writing new tests

Import `test` and `expect` from the fixture, not from `@playwright/test`. That way the test can run in the cloud. Use a page object for the page instead of putting locators in the test:

```ts
import { test, expect } from '../fixtures/lambdatest.fixture';
import { AmazonHomePage } from '../pages/amazon-home.page';

test('Amazon title', async ({ page }) => {
  await new AmazonHomePage(page).goto();
  await expect(page).toHaveTitle(/Amazon/);
});
```

- Name new files `*.spec.ts` inside `tests/` so test discovery finds them.
- For a new page, add a class in `pages/` named `<page-name>.page.ts`. Put its locators in the constructor and its actions in methods. Keep assertions in the tests.

## Configuration

| Setting | Where | Notes |
|---|---|---|
| `LT_CLOUD` | `hyperExecute.yaml` `env` | `true` runs tests on LambdaTest browsers |
| `LT_BUILD_NAME` | `hyperExecute.yaml` `env` | Build name on the Automation dashboard |
| `LT_USERNAME`, `LT_ACCESS_KEY` | CLI `--user` / `--key`, or your shell | Must be set when `LT_CLOUD=true` |
| `concurrency` | `hyperExecute.yaml` | Number of parallel machines; also the number of LambdaTest sessions used at once |
| Browser and OS | `fixtures/lambdatest.fixture.ts` (`capabilities`) | Default: Chrome latest on Windows 11 |
| `CI` | `hyperExecute.yaml` `env` | Makes `playwright.config.ts` use 2 retries and 1 worker, and fails on `test.only` |

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Job fails at the discovery step with "No tests found" | The discovery command printed nothing. Run `node scripts/discover-tests.js` locally; it should list each spec file. |
| Scenarios show **Skipped** ("no test id associated") although the tests passed | The tests ran without a LambdaTest session. Check that `LT_CLOUD: "true"` is in the YAML `env`. |
| `LT_CLOUD is true but LT_USERNAME / LT_ACCESS_KEY are not set` | Set the credentials in your shell, or pass `--user` and `--key` to the CLI. |
| Job hangs after a failed test | The HTML report tried to open a browser. The config already sets `open: 'never'`; keep it that way. |
| Amazon tests fail | Amazon sometimes shows bot checks or changes its page layout. These tests are examples and can be unstable. |
