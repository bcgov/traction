import { test as base, type BrowserContext } from '@playwright/test';

import { env, INNKEEPER_SKIP_REASON } from './env';
import { InnkeeperApp } from './pages/innkeeper/InnkeeperApp';
import { TenantApp } from './pages/tenant/TenantApp';
import { loadTenants, type TenantCredentials, type Tenants } from './state';

interface Fixtures {
  /** The tenants the setup project created for this run. */
  tenants: Tenants;
  /**
   * Opens a separate browser session and signs the tenant in.
   * Call it once for each tenant a test needs side by side.
   */
  signInAsTenant: (tenant: TenantCredentials) => Promise<TenantApp>;
  /** A signed-in innkeeper session. Skips the test when no innkeeper credentials are supplied. */
  innkeeper: InnkeeperApp;
}

/** Specs import `test` and `expect` from here rather than from Playwright. */
export const test = base.extend<Fixtures>({
  tenants: async ({}, use) => {
    await use(loadTenants());
  },

  signInAsTenant: async ({ browser }, use) => {
    const contexts: BrowserContext[] = [];
    await use(async (tenant) => {
      const context = await browser.newContext();
      contexts.push(context);
      const app = new TenantApp(await context.newPage());
      await app.signIn(tenant);
      return app;
    });
    await Promise.all(contexts.map((context) => context.close()));
  },

  innkeeper: async ({ browser }, use, testInfo) => {
    const credentials = env.innkeeper;
    if (!credentials) {
      testInfo.skip(true, INNKEEPER_SKIP_REASON);
      return;
    }
    const context = await browser.newContext();
    const app = new InnkeeperApp(await context.newPage());
    await app.signIn(credentials);
    await use(app);
    await context.close();
  },
});

export { expect } from '@playwright/test';
