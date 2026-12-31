/** A name that will not collide with earlier runs or retries against the same environment. */
export function uniqueName(prefix: string): string {
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `e2e-${prefix}-${stamp}-${suffix}`;
}
