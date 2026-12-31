import { expect, type Page } from '@playwright/test';

import { ReservationForm, type WalletDetails } from './ReservationForm';

export class TenantLoginPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async signIn(wallet: WalletDetails): Promise<void> {
    await this.goto();
    await this.page.locator('#wallet-id').fill(wallet.walletId);
    await this.page.locator('#wallet-secret').fill(wallet.walletKey);
    await this.page.getByRole('button', { name: 'Sign-In' }).click();
    await expect(this.page).toHaveURL(/\/dashboard$/);
  }

  async openReservationForm(): Promise<ReservationForm> {
    await this.goto();
    await this.page.getByRole('link', { name: 'Create Request!' }).click();
    return new ReservationForm(this.page);
  }
}
