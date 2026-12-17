# Playwright on HyperExecute: example

Playwright Test suite that runs on [LambdaTest HyperExecute](https://www.lambdatest.com/hyperexecute). The suite is split across parallel Windows machines, and each test runs in a LambdaTest cloud Chrome browser. The same tests also run locally with a normal Playwright browser.

## What's in the repo

| Path | Purpose |
|---|---|
| `tests/` | Test specs (playwright.dev docs, Amazon search, Amazon title check) |
| `fixtures/lambdatest.fixture.ts` | Replaces Playwright's `page` with a LambdaTest cloud browser when `LT_CLOUD=true`, and reports each test's pass/fail to its LambdaTest session |
| `hyperExecute.yaml` | HyperExecute job config: setup, caching, test discovery, autosplit, reports |
| `scripts/discover-tests.js` | Prints one spec file per line, so HyperExecute can split the suite |
| `playwright.config.ts` | Playwright config (Chromium project, HTML report) |
| `.github/workflows/playwright.yml` | GitHub Actions run with a local browser |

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
3. **Autosplit:** the files are shared out across `concurrency: 2` Windows machines. Each file runs with `npx playwright test $test`.
4. **Cloud browser:** `LT_CLOUD=true` (set in the YAML `env`) makes `fixtures/lambdatest.fixture.ts` connect each test to a LambdaTest Chrome browser. The test result is sent to that session, so each scenario shows as passed or failed in HyperExecute.
5. **Report:** the Playwright HTML report in `playwright-report/` is attached to the job.

## Writing new tests

Import `test` and `expect` from the fixture, not from `@playwright/test`. That way the test can run in the cloud:

```ts
import { test, expect } from '../fixtures/lambdatest.fixture';

test('example', async ({ page }) => {
  await page.goto('https://example.com/');
  await expect(page).toHaveTitle(/Example/);
});
```

Name new files `*.spec.ts` inside `tests/` so test discovery finds them.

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
