import { expect, type Locator, type Page } from '@playwright/test';

/**
 * A PrimeVue data table, together with the "Refresh Table" button of the card
 * it sits in. Every list page in the Tenant and Innkeeper UIs is built this way.
 */
export class DataTable {
  constructor(private readonly page: Page) {}

  row(text: string): Locator {
    return this.page.getByRole('row').filter({ hasText: text });
  }

  async refresh(): Promise<void> {
    await this.page.getByRole('button', { name: 'Refresh Table' }).click();
  }

  /**
   * Tables do not update on their own, so refresh until the row shows the value.
   * Use this for anything the agents settle in the background.
   */
  async expectRowToShow(
    rowText: string,
    cellText: string,
    timeout = 60_000
  ): Promise<void> {
    const cell = this.row(rowText).getByText(cellText, { exact: true });
    await expect(async () => {
      if (!(await cell.isVisible())) await this.refresh();
      await expect(cell).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout });
  }
}
