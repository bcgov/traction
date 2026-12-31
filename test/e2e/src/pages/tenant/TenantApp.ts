import { expect, type Page } from '@playwright/test';

import type { TenantCredentials } from '../../state';
import { ConnectionsPage } from './ConnectionsPage';
import { InvitationsPage } from './InvitationsPage';
import { TenantLoginPage } from './TenantLoginPage';

/** One tenant's browser session in the Tenant UI. Add a page object here as each area gets covered. */
export class TenantApp {
  readonly login: TenantLoginPage;
  readonly connections: ConnectionsPage;
  readonly invitations: InvitationsPage;

  constructor(readonly page: Page) {
    this.login = new TenantLoginPage(page);
    this.connections = new ConnectionsPage(page);
    this.invitations = new InvitationsPage(page);
  }

  async signIn(tenant: TenantCredentials): Promise<void> {
    await this.login.signIn(tenant);
    await expect(
      this.page.getByRole('heading', { name: tenant.name })
    ).toBeVisible();
  }
}
