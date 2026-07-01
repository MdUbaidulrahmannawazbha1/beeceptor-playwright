import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { runtimeConfig } from './config.js';

export function buildUniqueEndpointName(prefix = runtimeConfig.endpointPrefix) {
  const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '');
  return `${prefix}-${timestamp}`.toLowerCase();
}

export function buildEndpointUrl(endpointName, relativePath = '') {
  const normalizedPath = relativePath
    ? `/${String(relativePath).replace(/^\//, '')}`
    : '';

  return `https://${endpointName}.free.beeceptor.com${normalizedPath}`;
}

export function buildConsoleUrl(endpointName) {
  return `https://app.beeceptor.com/console/${endpointName}`;
}

export async function readJsonFixture(fixturePath) {
  const resolvedPath = fixturePath instanceof URL ? fileURLToPath(fixturePath) : fixturePath;
  const fileContent = await fs.readFile(resolvedPath, 'utf8');
  return JSON.parse(fileContent);
}

export function buildCalloutPayloadTemplate() {
  return `{
  "id": "{{oReqBody 'id'}}",
  "name": "{{oReqBody 'name'}}",
  "email": "{{oReqBody 'email'}}"
}`;
}

export async function captureFailureScreenshot(page, testInfo, label = 'failure') {
  const screenshotFile = testInfo.outputPath(`${label}.png`);
  await page.screenshot({ path: screenshotFile, fullPage: true });
  await testInfo.attach(label, {
    path: screenshotFile,
    contentType: 'image/png',
  });
}

export function createStepError(stepName, error) {
  const reason = error instanceof Error ? error.message : String(error);
  return new Error(`${stepName} failed: ${reason}`);
}

export async function readBodyText(page) {
  return page.locator('body').innerText();
}

export async function firstVisibleLocator(locators) {
  for (const locator of locators) {
    if (await locator.first().isVisible().catch(() => false)) {
      return locator.first();
    }
  }

  throw new Error('No matching visible locator was found.');
}

export function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
