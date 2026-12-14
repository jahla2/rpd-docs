import {NextRequest,NextResponse} from 'next/server';
import {cookieName,isRealm,localEnabled,origin,realmConfig,type Realm} from '@/security/local-config';
import {digest,sessions} from '@/security/local-session';
import {endSession,exchange,loginURL,refresh} from '@/security/local-oidc';

export const runtime='nodejs';
export const dynamic='force-dynamic';
type RouteContext={params:Promise<{flow:string[]}>};
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'};
const cookie={httpOnly:true,secure:true,sameSite:'lax' as const,path:'/'};
function response(message:string,status:number){return new NextResponse(message,{status,headers});}
function redirect(path:string|URL){return NextResponse.redirect(typeof path==='string'?new URL(path,origin):path,{status:303,headers});}
function clear(r:NextResponse,name:string){r.cookies.set(name,'',{...cookie,maxAge:0});}
function enabled(req:NextRequest){const forwarded=req.headers.get('x-forwarded-host');return localEnabled()&&req.headers.get('host')==='127.0.0.1:3000'&&(!forwarded||forwarded==='127.0.0.1:3000');}
function getCookie(req:NextRequest,realm:Realm,kind:'flow'|'session'){return req.cookies.get(cookieName(realm,kind))?.value??'';}
async function parse(req:NextRequest,ctx:RouteContext){
  const {flow}=await ctx.params;if(!enabled(req)||flow.length!==2||!isRealm(flow[1]))return null;
  return {op:flow[0],realm:flow[1]};
}
export async function GET(req:NextRequest,ctx:RouteContext){
  const route=await parse(req,ctx);if(!route)return response('Not found',404);
  const {op,realm}=route;if(op!=='callback')return response('Method not allowed',405);
  const q=req.nextUrl.searchParams;
  if(q.has('error')||q.getAll('state').length!==1||q.getAll('code').length!==1)return response('Sign-in rejected',400);
  const state=q.get('state')!,code=q.get('code')!;
  if(state.length!==43||code.length>4096||!code)return response('Sign-in rejected',400);
  const flow=sessions.consume(realm,getCookie(req,realm,'flow'),state);
  if(!flow)return response('Sign-in rejected',400);
  try{
    const c=realmConfig(realm);
    const token=await exchange(realm,code,flow.verifier,flow.nonce);
    const id=sessions.create(realm,token.subject,token.tokens,c.idleMs,Date.now()+c.absoluteMs,getCookie(req,realm,'session'));
    const r=redirect('/identity-preview/'+realm);clear(r,cookieName(realm,'flow'));r.cookies.set(cookieName(realm,'session'),id,{...cookie,maxAge:c.absoluteMs/1000});return r;
  }catch{const r=response('Sign-in unavailable',503);clear(r,cookieName(realm,'flow'));return r;}
}
export async function POST(req:NextRequest,ctx:RouteContext){
  const route=await parse(req,ctx);if(!route)return response('Not found',404);
  const {op,realm}=route;
  if(req.headers.get('origin')!==origin||req.headers.get('sec-fetch-site')==='cross-site')return response('Request rejected',403);
  if(op==='start'){
    try{const flow=sessions.begin(realm,getCookie(req,realm,'flow'));const url=await loginURL(realm,{state:flow.state,nonce:flow.nonce,challenge:digest(flow.verifier)});
      const r=redirect(url);r.cookies.set(cookieName(realm,'flow'),flow.id,{...cookie,maxAge:300});return r;
    }catch{return response('Sign-in unavailable',503);}
  }
  if(op!=='refresh'&&op!=='logout')return response('Method not allowed',405);
  if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return response('Request rejected',403);
  const length=Number(req.headers.get('content-length')??'0');if(!Number.isSafeInteger(length)||length<1||length>1024)return response('Request rejected',403);
  const raw=await req.text();if(raw.length>1024)return response('Request rejected',403);
  const fields=new URLSearchParams(raw);if(fields.getAll('csrf').length!==1)return response('Request rejected',403);
  const old=getCookie(req,realm,'session');const active=sessions.take(realm,old,fields.get('csrf')!);
  if(!active)return response('Session or request rejected',403);
  if(op==='logout'){
    let failed=false;try{await endSession(realm,active.tokens.refresh);}catch{failed=true;}
    const r=redirect('/identity-preview/'+realm+(failed?'?logout=local':''));clear(r,cookieName(realm,'session'));return r;
  }
  try{
    const c=realmConfig(realm),next=await refresh(realm,active.tokens.refresh,active.view.subject);
    const id=sessions.create(realm,next.subject,next.tokens,c.idleMs,active.view.absoluteUntil);
    const r=redirect('/identity-preview/'+realm);r.cookies.set(cookieName(realm,'session'),id,{...cookie,maxAge:Math.max(0,Math.floor((active.view.absoluteUntil-Date.now())/1000))});return r;
  }catch{const r=redirect('/identity-preview/'+realm+'?expired=1');clear(r,cookieName(realm,'session'));return r;}
}
