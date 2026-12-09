import {test,expect} from '@playwright/test';
import {randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const issuer='http://127.0.0.1:8180';
const app='http://127.0.0.1:3000';
const env=Object.fromEntries(readFileSync(resolve(process.cwd(),process.env.RPD_UNIFIED_TEST==='1'?'../../.env.unified':'../../.env.identity'),'utf8').split(/\r?\n/).filter(Boolean).map(line=>line.split('=',2)));
test('local customer login, CSRF, refresh, realm separation and logout',async({page,request,browser})=>{
 const adminResponse=await request.post(issuer+'/realms/master/protocol/openid-connect/token',{form:{grant_type:'password',client_id:'admin-cli',username:'local-identity-admin',password:env.RPD_IDENTITY_ADMIN_PASSWORD}});
 expect(adminResponse.status()).toBe(200);
 const {access_token:admin}=await adminResponse.json();
 const username='synthetic-bff-'+randomBytes(8).toString('hex'),password=randomBytes(32).toString('base64url');
 const users=issuer+'/admin/realms/rpd-customers/users';
 const created=await request.post(users,{headers:{Authorization:'Bearer '+admin},data:{username,email:username+'@example.invalid',firstName:'Synthetic',lastName:'BFF',enabled:true,emailVerified:true,credentials:[{type:'password',value:password,temporary:false}]}});
 expect(created.status()).toBe(201);
 const location=new URL(created.headers().location,issuer);
 if(location.origin!==issuer||!location.pathname.startsWith('/admin/realms/rpd-customers/users/'))throw new Error('Unexpected fixture location');
 let stage='local sign-in page';
 try{
   await page.goto('/login');await page.getByRole('link',{name:'Customer sign in'}).click();
   await expect(page.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible();
   stage="callback rejection";console.log('BFF test stage: '+stage);
   const invalid=await page.request.get(app+'/auth/callback/customer?state=invalid&code=invalid');
   expect(invalid.status()).toBe(400);
   stage="cross-origin rejection";console.log('BFF test stage: '+stage);
   const cross=await page.request.post(app+'/auth/start/customer',{headers:{Origin:'https://invalid.example'}});
   expect(cross.status()).toBe(403);
   stage="begin Keycloak sign-in";console.log('BFF test stage: '+stage);
   await page.getByRole('button',{name:'Sign in with Keycloak'}).click();
   stage="Keycloak login form";console.log('BFF test stage: '+stage);
   await expect.poll(()=>new URL(page.url()).origin,{timeout:15000}).toBe(issuer);
   await page.locator('#username').fill(username);await page.locator('#password').fill(password);
   stage="submit credentials";console.log('BFF test stage: '+stage);
   await page.locator('#kc-login').click();
   stage="callback and local session";console.log('BFF test stage: '+stage);
   await expect(page.getByText('Signed in to local identity preview.')).toBeVisible({timeout:30000});
   if(process.env.RPD_CONNECTED_PREVIEW==='synthetic'){
     stage='unassigned customer denied';console.log('BFF test stage: '+stage);
     await page.getByRole('link',{name:'Open connected document preview'}).click();
     await expect(page.getByText('Access denied: no active membership or document permission.')).toBeVisible();
     stage='operator seeds synthetic tenant membership';console.log('BFF test stage: '+stage);
     const subject=location.pathname.split('/').pop()!;
     if(process.env.RPD_UNIFIED_TEST==='1')execFileSync('python3',[resolve(process.cwd(),'../../scripts/dev/unified.py'),'seed',subject],{stdio:'pipe'});
     else execFileSync('python3',[resolve(process.cwd(),'../../scripts/identity/connected_preview.py'),'--subject',subject],{stdio:'pipe'});
     await page.reload();
     await expect(page.getByText('Connected to Go API and PostgreSQL.')).toBeVisible();
     await expect(page.getByText('sample-company-a.pdf')).toBeVisible();
     await expect(page.getByText('sample-company-b.pdf')).toHaveCount(0);
     await page.getByLabel('Test tenant').selectOption('a1000000-0000-4000-8000-000000000002');
     await page.getByRole('button',{name:'Load documents'}).click();
     await expect(page.getByText('Access denied: no active membership or document permission.')).toBeVisible();
     await expect(page.getByText('sample-company-b.pdf')).toHaveCount(0);
     expect((await request.get('http://127.0.0.1:8182/api/v1/customer-preview?tenant=a1000000-0000-4000-8000-000000000001')).status()).toBe(401);
     await page.goto('/identity-preview/customer');
   }
   stage="secure cookie and browser storage";console.log('BFF test stage: '+stage);
   const old=(await page.context().cookies(app)).find(c=>c.name==='rpd-local-customer-session');
   expect(Boolean(old?.httpOnly&&old.secure&&old.sameSite==='Lax'&&old.value.length===43)).toBe(true);
   expect(await page.evaluate(()=>document.cookie.includes('rpd-local-customer-session'))).toBe(false);
   expect(await page.evaluate(()=>/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./.test(JSON.stringify([localStorage,sessionStorage])))).toBe(false);
   stage="production preview denial";console.log('BFF test stage: '+stage);
   expect((await page.request.get(app+'/app')).status()).toBe(404);
   expect((await page.request.get(app+'/admin')).status()).toBe(404);
   stage="realm isolation";console.log('BFF test stage: '+stage);
   await page.goto('/identity-preview/platform');
   await expect(page.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible();
   await page.goto('/identity-preview/customer');
   stage="CSRF rejection";console.log('BFF test stage: '+stage);
   const rejected=await page.request.post(app+'/auth/logout/customer',{headers:{Origin:app},form:{csrf:'invalid'}});
   expect(rejected.status()).toBe(403);
   stage="refresh session";console.log('BFF test stage: '+stage);
   await page.getByRole('button',{name:'Refresh session'}).click();
   await expect(page.getByText('Signed in to local identity preview.')).toBeVisible({timeout:30000});
   stage="rotated handle";console.log('BFF test stage: '+stage);
   const rotated=(await page.context().cookies(app)).find(c=>c.name==='rpd-local-customer-session');
   expect(Boolean(rotated&&old&&rotated.value!==old.value)).toBe(true);
   stage="old cookie replay";console.log('BFF test stage: '+stage);
   const replay=await browser.newContext();
   try{
     await replay.addCookies([old!]);const p=await replay.newPage();await p.goto(app+'/identity-preview/customer');
     await expect(p.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible();
   }finally{await replay.close();}
   stage="logout";console.log('BFF test stage: '+stage);
   await page.getByRole('button',{name:'Sign out'}).click();
   await expect(page.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible({timeout:30000});
   expect((await page.context().cookies(app)).some(c=>c.name==='rpd-local-customer-session')).toBe(false);
   await expect(page.getByText('Identity provider logout could not be confirmed.',{exact:false})).toHaveCount(0);
 }catch{
   const u=new URL(page.url());
   const place=u.origin===app?'app':u.origin===issuer?'identity provider':'other origin';
   throw new Error('BFF smoke failed at '+stage+' ('+place+')');
 }finally{
   const removed=await fetch(location.href,{method:'DELETE',headers:{Authorization:'Bearer '+admin},redirect:'error',signal:AbortSignal.timeout(5000)});
   if(removed.status!==204)throw new Error('Synthetic account cleanup failed');
 }
});
