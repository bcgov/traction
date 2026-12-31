import { expect, test as setup } from '@playwright/test';

import { TractionApi } from '../../src/api/TractionApi';
import { env } from '../../src/env';
import { uniqueName } from '../../src/names';
import { TenantLoginPage } from '../../src/pages/tenant/TenantLoginPage';
import { resetTenants, saveTenant, TENANT_ROLES } from '../../src/state';

// One failure here means no test can run, so stop at the first
setup.describe.configure({ mode: 'serial' });

setup('environment is ready', async ({ request }) => {
  setup.setTimeout(180_000);
  resetTenants();

  // A fresh deployment can still be starting when the tests begin
  await expect(async () => {
    const api = await TractionApi.connect(request, env.baseUrl);
    expect(await api.isReady()).toBe(true);
  }, `${env.baseUrl} and its tenant proxy did not become ready`).toPass({
    timeout: 150_000,
  });
});

for (const role of TENANT_ROLES) {
  setup(`create the ${role} tenant`, async ({ page }) => {
    const name = uniqueName(role);

    const form = await new TenantLoginPage(page).openReservationForm();
    const wallet = await form.reserve({
      tenantName: name,
      email: `${name}@example.com`,
    });

    saveTenant(role, { name, ...wallet });
  });
}
