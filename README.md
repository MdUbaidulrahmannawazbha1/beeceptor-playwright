# Beeceptor Playwright Automation

Production-style Playwright automation for Beeceptor's pre-screening assignment. The project uses JavaScript, Playwright Test, and a Page Object Model so the flow stays maintainable instead of becoming one large script.

## Project Overview

This repository automates the Beeceptor flow end to end:

1. Open Beeceptor.
2. Sign in if the app requires authentication.
3. Create or reuse endpoints with unique names.
4. Configure a mock rule that performs an HTTP callout.
5. Trigger the endpoint through Playwright's APIRequestContext.
6. Verify response status, response body, and request history.
7. Clean up the rule and endpoints in a `finally` block.

## Folder Structure

```text
beeceptor-playwright/
pages/
    HomePage.js
    DashboardPage.js
    RulePage.js
    HistoryPage.js
tests/
    httpCallout.spec.js
utils/
    config.js
    constants.js
    helper.js
fixtures/
    payload.json
playwright.config.js
package.json
README.md
.gitignore
```

## Installation

```bash
npm install
npx playwright install chromium
```

If Beeceptor requires login for your account, create a `.env` file from `.env.example` and set:

```bash
BEECEPTOR_EMAIL=your-email
BEECEPTOR_PASSWORD=your-password
```

## Running Tests

```bash
npx playwright test
```

Helpful variants:

```bash
npm run test:headed
npm run test:debug
npm run lint
```

## Playwright Report

The configuration enables:

- HTML report output in `playwright-report/`
- Trace Viewer on first retry
- Screenshot capture on failure
- Video capture on failure

Open the HTML report after a run with:

```bash
npm run report
```

## Design Decisions

- The project uses a Page Object Model to keep selectors and UI actions isolated.
- All configuration lives in `utils/config.js` and `.env` values override defaults.
- The test uses `try/catch/finally` so cleanup still runs when the test fails.
- The test uses Playwright assertions and APIRequestContext instead of custom polling loops or hard waits.
- The HTTP callout payload is built from Beeceptor template helpers so the rule mirrors the assignment requirements.

## Assumptions

- Beeceptor may require authentication for rule management. If so, the account credentials must be provided through environment variables.
- Beeceptor UI labels can change over time, so the page objects use a few fallback locators to stay resilient.
- The inspection callout uses another Beeceptor endpoint so the verification stays inside the Beeceptor ecosystem instead of relying on an external service.

## Improvements

- Add storage-state based authentication if you want to reuse an already signed-in session.
- Tighten selectors after confirming the exact Beeceptor UI structure for your account.
- Add a second test for a negative rule path or alternate response behavior.
- Expand CI secrets handling so GitHub Actions can run the test against a real Beeceptor account.

## Screenshots

Failure screenshots are written to the Playwright output directory when the test fails. After a run, inspect `test-results/` or the HTML report for the captured evidence.
