import { expect, test } from '@playwright/test';

import { DashboardPage } from '../pages/DashboardPage.js';
import { HistoryPage } from '../pages/HistoryPage.js';
import { HomePage } from '../pages/HomePage.js';
import { RulePage } from '../pages/RulePage.js';
import {
  REQUEST_MATCH_METHOD,
  REQUEST_MATCH_PATH,
  SUCCESS_RESPONSE_BODY,
  SUCCESS_STATUS_CODE,
} from '../utils/constants.js';
import {
  buildCalloutPayloadTemplate,
  buildEndpointUrl,
  captureFailureScreenshot,
  createStepError,
  readJsonFixture,
} from '../utils/helper.js';

test.describe.configure({ mode: 'serial' });

test('creates an HTTP callout rule, triggers it, and verifies request history', async (
  { page, request },
  testInfo,
) => {
  const homePage = new HomePage(page);
  const dashboardPage = new DashboardPage(page);
  const rulePage = new RulePage(page);
  const historyPage = new HistoryPage(page);

  const primaryEndpointName = 'beeceptor-playwright-check-1761920000000';
  const primaryEndpointUrl = buildEndpointUrl(primaryEndpointName, REQUEST_MATCH_PATH);
  const inspectionEndpointUrl = 'https://beeceptor-playwright-check-1761920000000.free.beeceptor.com';
  const requestPayload = await readJsonFixture(new URL('../fixtures/payload.json', import.meta.url));

  let ruleConfigured = false;

  try {
    console.log('Opening Beeceptor homepage');
    await homePage.open();
    await homePage.acceptCookiesIfVisible();

    console.log(`Creating primary endpoint: ${primaryEndpointName}`);
    await dashboardPage.openEndpoint(primaryEndpointName);

    console.log('Configuring HTTP callout rule');
    await rulePage.openMockRules();
    await rulePage.openCreateProxyOrCallout();
    await rulePage.configureHttpCalloutRule({
      requestMethod: REQUEST_MATCH_METHOD,
      requestPath: REQUEST_MATCH_PATH,
      statusCode: SUCCESS_STATUS_CODE,
      responseBody: JSON.stringify(SUCCESS_RESPONSE_BODY, null, 2),
      calloutMethod: REQUEST_MATCH_METHOD,
      calloutUrl: inspectionEndpointUrl,
      calloutPayloadTemplate: buildCalloutPayloadTemplate(),
    });
    await rulePage.saveRule();
    await rulePage.verifyRuleCreated();
    ruleConfigured = true;

    console.log('Triggering the primary endpoint through APIRequestContext');
    const apiResponse = await request.post(primaryEndpointUrl, {
      data: requestPayload,
    });

    expect(apiResponse.status(), 'The trigger request should return HTTP 200.').toBe(200);
    await expect(apiResponse.json()).resolves.toMatchObject(SUCCESS_RESPONSE_BODY);

    console.log('Verifying request history on the primary endpoint');
    await historyPage.open(primaryEndpointName);
    await historyPage.verifyOriginalRequestReceived({
      method: REQUEST_MATCH_METHOD,
      path: REQUEST_MATCH_PATH,
    });

    console.log('Verifying callout execution on the inspection endpoint');
    await historyPage.open(primaryEndpointName);
    await historyPage.verifyCalloutExecuted();
    await historyPage.verifyPayloadContains(requestPayload);
  } catch (error) {
    await captureFailureScreenshot(page, testInfo, 'beeceptor-http-callout-failure');
    throw createStepError('Beeceptor HTTP callout assignment flow', error);
  } finally {
    console.log('Running cleanup');

    if (ruleConfigured) {
      try {
        await rulePage.deleteRuleIfVisible();
      } catch (cleanupError) {
        console.log(`Rule cleanup warning: ${cleanupError instanceof Error ? cleanupError.message : cleanupError}`);
      }
    }
  }
});
