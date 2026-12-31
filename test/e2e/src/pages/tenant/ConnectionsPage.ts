import { expect, type Page } from '@playwright/test';

import { DataTable } from '../components/DataTable';

export class ConnectionsPage {
  readonly table: DataTable;

  constructor(private readonly page: Page) {
    this.table = new DataTable(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/connections');
  }

  /** Accepts an invitation URL with the form's defaults. */
  async acceptInvitation(invitationUrl: string, alias: string): Promise<void> {
    await this.goto();
    await this.page.getByRole('button', { name: 'Accept Invitation' }).click();

    const dialog = this.page.getByRole('dialog');
    await dialog.locator('#inviteUrl').fill(invitationUrl);
    await dialog.locator('#inviteUrl').press('Enter');

    await dialog.locator('#alias').fill(alias);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await expect(dialog).toBeHidden();
  }

  /** The connection settles in the background, so this waits for the state to arrive. */
  async expectConnection(alias: string, state = 'active'): Promise<void> {
    if (!this.page.url().endsWith('/connections')) await this.goto();
    await this.table.expectRowToShow(alias, state);
  }
}
