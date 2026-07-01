import { expect } from '@playwright/test';

import { runtimeConfig } from '../utils/config.js';

export class HomePage {
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto(runtimeConfig.siteBaseUrl, { waitUntil: 'domcontentloaded' });
    await expect(this.page).toHaveTitle(/Beeceptor|Mock APIs/i);
  }

  async acceptCookiesIfVisible() {
    const acceptButton = this.page.getByRole('button', { name: /^accept$/i });

    if (await acceptButton.isVisible().catch(() => false)) {
      await acceptButton.click();
    }
  }

  async openAppLogin() {
    await this.page.goto(`${runtimeConfig.appBaseUrl}/login`, {
      waitUntil: 'domcontentloaded',
    });
    await expect(this.page).toHaveTitle(/Sign In/i);
  }
}
