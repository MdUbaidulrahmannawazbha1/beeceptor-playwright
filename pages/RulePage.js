import { expect } from '@playwright/test';

export class RulePage {
  constructor(page) {
    this.page = page;
  }

  async openMockRules() {
    const createRuleButton = this.page.locator('#createNew');
    await createRuleButton.evaluate((element) => element.click());
    await expect(this.page.getByText(/mock rules/i).first()).toBeVisible();
  }

  async openCreateProxyOrCallout() {
    await this.page.locator('button').filter({ hasText: /Synchronous Request Configuration \(HTTP Callout\)/i }).first().evaluate((button) => button.click());
  }

  async configureHttpCalloutRule({
    requestMethod,
    requestPath,
    statusCode,
    responseBody,
    calloutMethod,
    calloutUrl,
    calloutPayloadTemplate,
  }) {
    await this.setRequestMatching(requestMethod, requestPath);
    await this.setResponseBehavior(statusCode, responseBody);
    await this.setCalloutBehavior(calloutMethod, calloutUrl, calloutPayloadTemplate);
  }

  async setRequestMatching(requestMethod, requestPath) {
    await this.page.locator('select[name="matchMethod"]').first().selectOption(requestMethod);
    await this.page.locator('select[name="ruleType"]').selectOption('EM');
    await this.page.locator('#matchPath').fill(requestPath);
  }

  async setResponseBehavior(statusCode, responseBody) {
    await this.page.locator('select[name="behavior"]').selectOption('no-wait');
    await this.page.getByLabel('Return HTTP status as').fill(String(statusCode));
    await this.page.locator('textarea').fill(responseBody);
  }

  async setCalloutBehavior(calloutMethod, calloutUrl, calloutPayloadTemplate) {
    await this.page.locator('select[name="matchMethodProxy"]').first().selectOption(calloutMethod);
    await this.page.locator('#targetDomain').evaluate((input, value) => {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, calloutUrl);
    await this.page.locator('textarea').fill(calloutPayloadTemplate);
  }

  async saveRule() {
    await this.page.locator('#saveV2Rule').click();
    await expect(this.page.getByRole('button', { name: /add a mock rule/i })).toBeVisible();
  }

  async verifyRuleCreated() {
    await expect(this.page.getByText(/mock rules/i)).toBeVisible();
  }

  async deleteRuleIfVisible() {
    const deleteButton = this.page.getByRole('button', { name: /delete rule|delete/i });

    if (await deleteButton.isVisible().catch(() => false)) {
      await deleteButton.click();
      const confirmButton = this.page.getByRole('button', { name: /delete|confirm/i });
      if (await confirmButton.isVisible().catch(() => false)) {
        await confirmButton.click();
      }
    }
  }
}
