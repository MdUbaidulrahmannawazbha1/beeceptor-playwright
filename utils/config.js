import dotenv from 'dotenv';

dotenv.config();

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const runtimeConfig = {
  siteBaseUrl: process.env.SITE_BASE_URL ?? 'https://beeceptor.com',
  appBaseUrl: process.env.APP_BASE_URL ?? 'https://app.beeceptor.com',
  calloutUrl:
    process.env.CALLOUT_URL ?? 'https://sample-api.free.beeceptor.com/public/service-status',
  endpointPrefix: process.env.ENDPOINT_PREFIX ?? 'beeceptor-playwright',
  beeceptorEmail: process.env.BEECEPTOR_EMAIL ?? '',
  beeceptorPassword: process.env.BEECEPTOR_PASSWORD ?? '',
  timeoutMs: toNumber(process.env.TIMEOUT_MS, 120_000),
  actionTimeoutMs: toNumber(process.env.ACTION_TIMEOUT_MS, 15_000),
  navigationTimeoutMs: toNumber(process.env.NAVIGATION_TIMEOUT_MS, 30_000),
};

export function hasBeeceptorCredentials() {
  return Boolean(runtimeConfig.beeceptorEmail && runtimeConfig.beeceptorPassword);
}
