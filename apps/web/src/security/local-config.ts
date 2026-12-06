// Explicit synthetic-only mode. Never use these loopback settings behind a proxy.
export type Realm = 'customer' | 'platform';
export const origin = 'http://127.0.0.1:3000';
export function isRealm(value: string): value is Realm { return value === 'customer' || value === 'platform'; }
export function localEnabled() { return process.env.RPD_LOCAL_BFF === 'synthetic'; }
export function realmConfig(realm: Realm) {
  if (!localEnabled()) throw new Error('Local identity disabled');
  const customer = realm === 'customer';
  const secret = customer ? process.env.RPD_CUSTOMER_CLIENT_SECRET : process.env.RPD_WORKFORCE_CLIENT_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw new Error('Local identity configuration invalid');
  const issuer = 'http://127.0.0.1:8180/realms/' + (customer ? 'rpd-customers' : 'rpd-platform');
  return { issuer, client: customer ? 'rpd-web' : 'rpd-platform-web', audience: customer ? 'rpd-api' : 'rpd-platform-api', secret,
    callback: origin + '/auth/callback/' + realm, idleMs: (customer ? 30 : 15) * 60_000, absoluteMs: (customer ? 8 : 4) * 3_600_000 };
}
export const cookieName = (realm: Realm, kind: 'flow'|'session') => 'rpd-local-' + realm + '-' + kind;
