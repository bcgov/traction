import { test } from '../../src/fixtures';

test('innkeeper signs in and finds the new tenants', async ({
  innkeeper,
  tenants,
}) => {
  await innkeeper.tenants.expectTenant(tenants.issuer.name);
  await innkeeper.tenants.expectTenant(tenants.holder.name);
});
