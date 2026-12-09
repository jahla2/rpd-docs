import {createLocalJWKSet,jwtVerify,type JWTPayload,type JSONWebKeySet} from 'jose';
import {identityTransport,realmConfig,type Realm} from './local-config.ts';
import {equal,type Tokens} from './local-session.ts';
type Config=ReturnType<typeof realmConfig>;
type Meta={issuer:string;authorization_endpoint:string;token_endpoint:string;jwks_uri:string;end_session_endpoint:string};
const maxBody=256*1024;
async function readJson(url:string,form?:URLSearchParams):Promise<unknown>{
  const response=await fetch(identityTransport(url),{method:form?'POST':'GET',body:form,headers:form?{'Content-Type':'application/x-www-form-urlencoded'}:{Accept:'application/json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!response.ok||!response.body)throw new Error('Identity provider rejected request');
  const reader=response.body.getReader(), chunks:Uint8Array[]=[];let length=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>maxBody)throw new Error('Identity response too large');chunks.push(value);}}
  finally{await reader.cancel().catch(()=>{});}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
async function metadata(c:Config):Promise<Meta>{
  const m=await readJson(c.issuer+'/.well-known/openid-configuration') as Meta;
  if(m.issuer!==c.issuer||m.authorization_endpoint!==c.issuer+'/protocol/openid-connect/auth'||m.token_endpoint!==c.issuer+'/protocol/openid-connect/token'||m.jwks_uri!==c.issuer+'/protocol/openid-connect/certs'||m.end_session_endpoint!==c.issuer+'/protocol/openid-connect/logout')throw new Error('Untrusted identity metadata');
  return m;
}
export async function loginURL(realm:Realm,flow:{state:string;nonce:string;challenge:string}){
  const c=realmConfig(realm),m=await metadata(c);
  const u=new URL(m.authorization_endpoint);
  u.search=new URLSearchParams({client_id:c.client,redirect_uri:c.callback,response_type:'code',scope:'openid',state:flow.state,nonce:flow.nonce,code_challenge:flow.challenge,code_challenge_method:'S256'}).toString();
  return u;
}
function boundedToken(v:unknown):v is string{return typeof v==='string'&&v.length>0&&v.length<=16384&&v.split('.').length===3;}
function checkHeader(header:Record<string,unknown>){
  if(!header.kid||typeof header.kid!=='string'||header.kid.length>256||['jku','jwk','x5u','x5c','crit'].some(x=>Object.hasOwn(header,x)))throw new Error('Untrusted token header');
}
async function verifyTokens(c:Config,m:Meta,body:unknown,nonce?:string,subject?:string):Promise<{subject:string;tokens:Tokens}>{
  const t=body as {access_token?:unknown;refresh_token?:unknown;id_token?:unknown;token_type?:unknown};
  if(!boundedToken(t.access_token)||!boundedToken(t.refresh_token)||typeof t.token_type!=='string'||t.token_type.toLowerCase()!=='bearer')throw new Error('Invalid token response');
  const jwks=await readJson(m.jwks_uri) as JSONWebKeySet;
  if(!Array.isArray(jwks.keys)||jwks.keys.length>64)throw new Error('Invalid JWKS');
  const keys=createLocalJWKSet({keys:jwks.keys.filter(k=>k.kty==='RSA'&&k.use==='sig'&&k.alg==='RS256')});
  const options={issuer:c.issuer,algorithms:['RS256'],clockTolerance:15,requiredClaims:['sub','iat','exp']};
  const access=await jwtVerify(t.access_token,keys,{...options,audience:c.audience});
  checkHeader(access.protectedHeader);
  const a=access.payload;
  if(a.typ!=='Bearer'||a.azp!==c.client||!a.sub||typeof a.exp!=='number'||typeof a.iat!=='number'||a.exp<=a.iat||a.exp-a.iat>300||a.iat>Date.now()/1000+15||(subject&&a.sub!==subject))throw new Error('Invalid access token profile');
  if(nonce!==undefined||t.id_token!==undefined){
    if(!boundedToken(t.id_token))throw new Error('Missing ID token');
    const id=await jwtVerify(t.id_token,keys,{...options,audience:c.client});checkHeader(id.protectedHeader);
    const p:JWTPayload=id.payload;
    if(p.typ!=='ID'||p.sub!==a.sub||p.azp!==c.client||typeof p.iat!=='number'||p.iat>Date.now()/1000+15||(nonce!==undefined&&(typeof p.nonce!=='string'||!equal(p.nonce,nonce))))throw new Error('Invalid ID token profile');
  }
  return {subject:a.sub,tokens:{access:t.access_token,refresh:t.refresh_token,expires:a.exp*1000}};
}
export async function exchange(realm:Realm,code:string,verifier:string,nonce:string){
  const c=realmConfig(realm),m=await metadata(c);
  const t=await readJson(m.token_endpoint,new URLSearchParams({grant_type:'authorization_code',client_id:c.client,client_secret:c.secret,redirect_uri:c.callback,code,code_verifier:verifier}));
  return verifyTokens(c,m,t,nonce);
}
export async function refresh(realm:Realm,token:string,subject:string){
  const c=realmConfig(realm),m=await metadata(c);
  const t=await readJson(m.token_endpoint,new URLSearchParams({grant_type:'refresh_token',client_id:c.client,client_secret:c.secret,refresh_token:token}));
  return verifyTokens(c,m,t,undefined,subject);
}
export async function endSession(realm:Realm,token:string){
  const c=realmConfig(realm),m=await metadata(c);
  const r=await fetch(identityTransport(m.end_session_endpoint),{method:'POST',body:new URLSearchParams({client_id:c.client,client_secret:c.secret,refresh_token:token}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw new Error('Identity logout unavailable');
}
