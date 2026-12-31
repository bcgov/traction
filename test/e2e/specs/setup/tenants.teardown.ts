import { test as teardown } from '@playwright/test';

import { TractionApi } from '../../src/api/TractionApi';
import { env, INNKEEPER_SKIP_REASON } from '../../src/env';
import { loadCreatedTenants, resetTenants } from '../../src/state';

teardown('remove the tenants this run created', async ({ request }) => {
  teardown.skip(env.keepTenants, 'E2E_KEEP_TENANTS is set');
  const innkeeper = env.innkeeper;
  if (!innkeeper) {
    teardown.skip(true, `${INNKEEPER_SKIP_REASON}, so the tenants stay`);
    return;
  }

  const api = await TractionApi.connect(request, env.baseUrl);
  const innkeeperToken = await api.innkeeperToken(innkeeper);

  // Leftover tenants are a nuisance, not a product failure, so report and carry on
  for (const tenant of loadCreatedTenants()) {
    try {
      const tenantId = await api.tenantId(await api.tenantToken(tenant));
      await api.hardDeleteTenant(innkeeperToken, tenantId);
    } catch (error) {
      console.warn(`Could not remove tenant ${tenant.name}:`, error);
    }
  }
  resetTenants();
});
