import {createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual} from 'node:crypto';
import type {Realm} from './local-config.ts';

export const randomId = () => randomBytes(32).toString('base64url');
export const digest = (value: string) => createHash('sha256').update(value).digest('base64url');
export function equal(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x,y);
}
const handle = (v: string) => /^[A-Za-z0-9_-]{43}$/.test(v);
type Flow = {realm: Realm; state: string; nonce: string; verifier: string; expires: number};
export type Tokens = {access: string; refresh: string; expires: number};
type Session = {realm: Realm; subject: string; csrf: string; idleUntil: number; absoluteUntil: number; sealed: string};
export type SessionView = Omit<Session,'sealed'>;
const limit = 512;

export class LocalSessions {
  private flows = new Map<string,Flow>();
  private sessions = new Map<string,Session>();
  private key = randomBytes(32);
  private now: () => number;
  constructor(now: () => number = Date.now) { this.now=now; }
  private prune() {
    const now=this.now();
    for(const [k,v] of this.flows) if(v.expires<=now)this.flows.delete(k);
    for(const [k,v] of this.sessions) if(v.idleUntil<=now||v.absoluteUntil<=now)this.sessions.delete(k);
  }
  private seal(tokens: Tokens, realm: Realm, subject: string) {
    const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',this.key,iv);
    cipher.setAAD(Buffer.from(JSON.stringify([realm,subject])));
    return Buffer.concat([iv,cipher.update(JSON.stringify(tokens),'utf8'),cipher.final(),cipher.getAuthTag()]).toString('base64url');
  }
  private open(s: Session): Tokens {
    const b=Buffer.from(s.sealed,'base64url'), d=createDecipheriv('aes-256-gcm',this.key,b.subarray(0,12));
    d.setAAD(Buffer.from(JSON.stringify([s.realm,s.subject])));d.setAuthTag(b.subarray(-16));
    return JSON.parse(Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString('utf8')) as Tokens;
  }
  begin(realm: Realm, previous = '') {
    this.prune();
    if(handle(previous))this.flows.delete(digest(previous));
    if(this.flows.size>=limit)throw new Error('Local session capacity reached');
    const id=randomId(), flow={realm,state:randomId(),nonce:randomId(),verifier:randomId(),expires:this.now()+300_000};
    this.flows.set(digest(id),flow);return {id,...flow};
  }
  consume(realm: Realm,id: string,state: string): Flow|null {
    this.prune();if(!handle(id))return null;
    const k=digest(id),f=this.flows.get(k);
    if(!f||f.realm!==realm||!equal(f.state,state))return null;
    this.flows.delete(k);return f;
  }
  create(realm: Realm,subject: string,tokens: Tokens,idleMs: number,absoluteUntil: number,previous='') {
    this.prune();
    if(handle(previous))this.revoke(realm,previous);
    if(this.sessions.size>=limit||absoluteUntil<=this.now())throw new Error('Local session capacity or expiry');
    const id=randomId(), s={realm,subject,csrf:randomId(),idleUntil:Math.min(this.now()+idleMs,absoluteUntil),absoluteUntil,sealed:this.seal(tokens,realm,subject)};
    this.sessions.set(digest(id),s);return id;
  }
  view(realm: Realm,id: string):SessionView|null {
    this.prune();if(!handle(id))return null;
    const s=this.sessions.get(digest(id));if(!s||s.realm!==realm)return null;
    return {realm:s.realm,subject:s.subject,csrf:s.csrf,idleUntil:s.idleUntil,absoluteUntil:s.absoluteUntil};
  }
  // Server-only access for the fixed synthetic backend. No refresh token leaves the store.
  accessToken(realm: Realm,id: string):string|null {
    if(!this.view(realm,id))return null;
    const s=this.sessions.get(digest(id));if(!s)return null;
    const token=this.open(s);return token.expires>this.now()?token.access:null;
  }
  // Atomic consume before async refresh/logout; concurrent reuse fails closed.
  take(realm: Realm,id: string,csrf: string) {
    const v=this.view(realm,id);if(!v||!equal(v.csrf,csrf))return null;
    const k=digest(id),s=this.sessions.get(k)!;this.sessions.delete(k);
    return {view:v,tokens:this.open(s)};
  }
  revoke(realm: Realm,id: string) {
    if(!handle(id))return;
    const k=digest(id);if(this.sessions.get(k)?.realm===realm)this.sessions.delete(k);
  }
}
// Next route bundles share one process-local store. Restart invalidates sessions.
// This deliberately does not support replicas or production session persistence.
const globalStore=globalThis as typeof globalThis & {__rpdLocalSessions?:LocalSessions};
export const sessions=globalStore.__rpdLocalSessions??=new LocalSessions();
