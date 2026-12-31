import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { PACKAGE_ROOT } from './env';

/**
 * Data handed from the setup project to the test projects.
 * It lives in a file because each Playwright project can run in its own process.
 */

export interface TenantCredentials {
  name: string;
  walletId: string;
  walletKey: string;
}

export const TENANT_ROLES = ['issuer', 'holder'] as const;
export type TenantRole = (typeof TENANT_ROLES)[number];
export type Tenants = Record<TenantRole, TenantCredentials>;

const STATE_DIR = path.join(PACKAGE_ROOT, '.state');
const TENANTS_FILE = path.join(STATE_DIR, 'tenants.json');

function readTenantsFile(): Partial<Tenants> {
  try {
    return JSON.parse(readFileSync(TENANTS_FILE, 'utf8')) as Partial<Tenants>;
  } catch {
    return {};
  }
}

export function resetTenants(): void {
  rmSync(TENANTS_FILE, { force: true });
}

export function saveTenant(role: TenantRole, tenant: TenantCredentials): void {
  mkdirSync(STATE_DIR, { recursive: true });
  const tenants = { ...readTenantsFile(), [role]: tenant };
  writeFileSync(TENANTS_FILE, JSON.stringify(tenants, null, 2));
}

/** Tenants the setup project has created so far; may be incomplete. */
export function loadCreatedTenants(): TenantCredentials[] {
  return Object.values(readTenantsFile());
}

export function loadTenants(): Tenants {
  const tenants = readTenantsFile();
  const missing = TENANT_ROLES.filter((role) => !tenants[role]);
  if (missing.length > 0) {
    throw new Error(
      `No saved ${missing.join(' or ')} tenant. Run the "setup" project first ` +
        '(it runs automatically unless --no-deps is passed).'
    );
  }
  return tenants as Tenants;
}
