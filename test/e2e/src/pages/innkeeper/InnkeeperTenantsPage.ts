import { expect, type Page } from '@playwright/test';

import { DataTable } from '../components/DataTable';

export class InnkeeperTenantsPage {
  readonly table: DataTable;

  constructor(private readonly page: Page) {
    this.table = new DataTable(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/innkeeper/tenants');
  }

  async search(text: string): Promise<void> {
    await this.page.getByPlaceholder('Search Tenants').fill(text);
  }

  async expectTenant(name: string): Promise<void> {
    await this.search(name);
    await expect(this.table.row(name)).toBeVisible();
  }
}
