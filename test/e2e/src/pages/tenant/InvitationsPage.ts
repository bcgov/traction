import { expect, type Page } from '@playwright/test';

import { DataTable } from '../components/DataTable';

export class InvitationsPage {
  readonly table: DataTable;

  constructor(private readonly page: Page) {
    this.table = new DataTable(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/connections/invitations');
  }

  /** Creates a single-use invitation with the form's defaults and returns its URL. */
  async createInvitation(alias: string): Promise<string> {
    await this.goto();
    await this.page.getByRole('button', { name: 'Create Invitation' }).click();

    const form = this.page.getByRole('dialog').locator('form');
    await form.locator('input[name="alias"]').fill(alias);
    await form.getByRole('button', { name: 'Submit' }).click();

    const url = form.locator('#inviteUrl');
    await expect(url).toHaveValue(/^https?:\/\//);
    const invitationUrl = await url.inputValue();

    await form.getByRole('button', { name: 'Close' }).click();
    await expect(this.page.getByRole('dialog')).toBeHidden();
    return invitationUrl;
  }
}
