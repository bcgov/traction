import { existsSync } from 'node:fs';
import path from 'node:path';

export const PACKAGE_ROOT = path.resolve(__dirname, '..');

// Values already in the environment win, so CI settings override a local .env
const envFile = path.join(PACKAGE_ROOT, '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

function read(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export interface InnkeeperCredentials {
  tenantId: string;
  walletKey: string;
}

function readInnkeeper(): InnkeeperCredentials | undefined {
  const tenantId = read('E2E_INNKEEPER_TENANT_ID');
  const walletKey = read('E2E_INNKEEPER_WALLET_KEY');
  return tenantId && walletKey ? { tenantId, walletKey } : undefined;
}

export const env = {
  /** Root URL of the Tenant UI under test */
  baseUrl: (read('E2E_BASE_URL') ?? 'http://localhost:5101').replace(
    /\/+$/,
    ''
  ),
  /** Undefined when not supplied; tests that need the innkeeper are skipped */
  innkeeper: readInnkeeper(),
  /** Leave the tenants a run created in place, for looking at a failure by hand */
  keepTenants: read('E2E_KEEP_TENANTS') === 'true',
  isCI: !!process.env.CI,
};

export const INNKEEPER_SKIP_REASON =
  'E2E_INNKEEPER_TENANT_ID and E2E_INNKEEPER_WALLET_KEY are not set';
