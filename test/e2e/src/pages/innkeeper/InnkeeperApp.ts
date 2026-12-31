import type { Page } from '@playwright/test';

import type { InnkeeperCredentials } from '../../env';
import { InnkeeperLoginPage } from './InnkeeperLoginPage';
import { InnkeeperTenantsPage } from './InnkeeperTenantsPage';

/** The innkeeper's browser session. Add a page object here as each area gets covered. */
export class InnkeeperApp {
  readonly login: InnkeeperLoginPage;
  readonly tenants: InnkeeperTenantsPage;

  constructor(readonly page: Page) {
    this.login = new InnkeeperLoginPage(page);
    this.tenants = new InnkeeperTenantsPage(page);
  }

  async signIn(innkeeper: InnkeeperCredentials): Promise<void> {
    await this.login.signIn(innkeeper);
  }
}
