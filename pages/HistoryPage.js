import { expect } from '@playwright/test';

import { buildConsoleUrl, escapeRegExp, readBodyText } from '../utils/helper.js';

export class HistoryPage {
  constructor(page) {
    this.page = page;
  }

  async open(endpointName) {
    await this.page.goto(buildConsoleUrl(endpointName), { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle');
  }

  async verifyOriginalRequestReceived({ method, path }) {
    const pageText = await readBodyText(this.page);
    expect(pageText).toMatch(new RegExp(`${escapeRegExp(method)}.*${escapeRegExp(path)}`, 'is'));
  }

  async verifyCalloutExecuted() {
    const pageText = await readBodyText(this.page);
    expect(pageText).toMatch(/callout|forwarded|proxy|request inspection/i);
  }

  async verifyPayloadContains(payload) {
    const pageText = await readBodyText(this.page);
    expect(pageText).toContain(String(payload.id));
    expect(pageText).toContain(payload.name);
    expect(pageText).toContain(payload.email);
  }

  async waitForHistoryToContain(text) {
    await expect.poll(async () => readBodyText(this.page), {
      timeout: 20_000,
    }).toContain(text);
  }
}
