import { expect, type Page } from '@playwright/test';

import type { InnkeeperCredentials } from '../../env';

export class InnkeeperLoginPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/innkeeper');
  }

  async signIn(innkeeper: InnkeeperCredentials): Promise<void> {
    await this.goto();
    await this.page.locator('#admin-name').fill(innkeeper.tenantId);
    await this.page.locator('#admin-key').fill(innkeeper.walletKey);
    await this.page.getByRole('button', { name: 'Sign-In' }).click();
    await expect(this.page).toHaveURL(/\/innkeeper\/tenants$/);
  }
}
