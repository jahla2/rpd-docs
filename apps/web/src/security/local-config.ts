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

// Fixed transport addresses only; never accept a caller-supplied upstream.
export function unifiedEnabled() { return localEnabled() && process.env.RPD_UNIFIED_DEV === 'synthetic' && process.env.RPD_CONNECTED_PREVIEW === 'synthetic'; }
export function identityTransport(url:string) {
  if (!unifiedEnabled()) return url;
  const u=new URL(url);
  if(u.origin!=='http://127.0.0.1:8180'||u.username||u.password||u.search||u.hash||
     !/^\/realms\/rpd-(customers|platform)\/(\.well-known\/openid-configuration|protocol\/openid-connect\/(token|certs|logout))$/.test(u.pathname))
    throw new Error('Untrusted internal identity transport');
  return 'http://keycloak:8080'+u.pathname;
}
export function customerPreviewOrigin() { return unifiedEnabled()?'http://customer-preview:8182':'http://127.0.0.1:8182'; }
