import { expect } from '@playwright/test';

import { runtimeConfig } from '../utils/config.js';
import { buildConsoleUrl } from '../utils/helper.js';

export class DashboardPage {
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto(runtimeConfig.siteBaseUrl, { waitUntil: 'domcontentloaded' });
  }

  async createOrReuseEndpoint(endpointName) {
    await this.page.goto(buildConsoleUrl(endpointName), { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle');
    await expect(this.page.getByRole('heading', { level: 2 }).filter({ hasText: endpointName }).first()).toBeVisible();
    return {
      endpointName,
      endpointUrl: `https://${endpointName}.free.beeceptor.com`,
      consoleUrl: buildConsoleUrl(endpointName),
    };
  }

  async openEndpoint(endpointName) {
    return this.createOrReuseEndpoint(endpointName);
  }

  async deleteEndpointIfVisible(endpointName) {
    await this.page.goto(buildConsoleUrl(endpointName), { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle');
  }
}
