import type { APIRequestContext, APIResponse } from '@playwright/test';

import type { InnkeeperCredentials } from '../env';
import type { TenantCredentials } from '../state';

async function json<T>(response: APIResponse, action: string): Promise<T> {
  if (!response.ok()) {
    throw new Error(
      `${action} failed: ${response.status()} ${response.statusText()}`
    );
  }
  return (await response.json()) as T;
}

/**
 * Direct calls to the Traction tenant proxy, for work that is not the subject
 * of a test: checking the environment is up, and cleaning up afterwards.
 */
export class TractionApi {
  private constructor(
    private readonly request: APIRequestContext,
    private readonly proxyUrl: string
  ) {}

  /** The Tenant UI publishes the tenant proxy it uses, so its URL is the only setting needed. */
  static async connect(
    request: APIRequestContext,
    baseUrl: string
  ): Promise<TractionApi> {
    // Without this header the Tenant UI answers /config with its index page
    const config = await json<{ frontend: { tenantProxyPath: string } }>(
      await request.get(`${baseUrl}/config`, {
        headers: { Accept: 'application/json' },
      }),
      'Reading the Tenant UI config'
    );
    return new TractionApi(
      request,
      config.frontend.tenantProxyPath.replace(/\/+$/, '')
    );
  }

  async isReady(): Promise<boolean> {
    const response = await this.request.get(`${this.proxyUrl}/status/ready`);
    if (!response.ok()) return false;
    const body = (await response.json()) as { ready?: boolean };
    return body.ready === true;
  }

  async innkeeperToken(innkeeper: InnkeeperCredentials): Promise<string> {
    const body = await json<{ token: string }>(
      await this.request.post(
        `${this.proxyUrl}/multitenancy/tenant/${innkeeper.tenantId}/token`,
        { data: { wallet_key: innkeeper.walletKey } }
      ),
      'Innkeeper sign-in'
    );
    return body.token;
  }

  async tenantToken(tenant: TenantCredentials): Promise<string> {
    const body = await json<{ token: string }>(
      await this.request.post(
        `${this.proxyUrl}/multitenancy/wallet/${tenant.walletId}/token`,
        { data: { wallet_key: tenant.walletKey } }
      ),
      `Sign-in for tenant ${tenant.name}`
    );
    return body.token;
  }

  async tenantId(tenantToken: string): Promise<string> {
    const body = await json<{ tenant_id: string }>(
      await this.request.get(`${this.proxyUrl}/tenant`, {
        headers: { Authorization: `Bearer ${tenantToken}` },
      }),
      'Reading the tenant record'
    );
    return body.tenant_id;
  }

  /** Removes the tenant and its wallet for good. */
  async hardDeleteTenant(
    innkeeperToken: string,
    tenantId: string
  ): Promise<void> {
    await json(
      await this.request.delete(
        `${this.proxyUrl}/innkeeper/tenants/${tenantId}/hard`,
        { headers: { Authorization: `Bearer ${innkeeperToken}` } }
      ),
      `Deleting tenant ${tenantId}`
    );
  }
}
