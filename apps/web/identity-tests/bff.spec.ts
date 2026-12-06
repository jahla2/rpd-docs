import {test,expect} from '@playwright/test';
import {randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const issuer='http://127.0.0.1:8180';
const app='http://127.0.0.1:3000';
const env=Object.fromEntries(readFileSync(resolve(process.cwd(),'../../.env.identity'),'utf8').split(/\r?\n/).filter(Boolean).map(line=>line.split('=',2)));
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
 try{
   await page.goto('/login');await page.getByRole('link',{name:'Customer sign in'}).click();
   await expect(page.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible();
   const invalid=await page.request.get(app+'/auth/callback/customer?state=invalid&code=invalid');
   expect(invalid.status()).toBe(400);
   const cross=await page.request.post(app+'/auth/start/customer',{headers:{Origin:'https://invalid.example'}});
   expect(cross.status()).toBe(403);
   await page.getByRole('button',{name:'Sign in with Keycloak'}).click();
   await page.locator('#username').fill(username);await page.locator('#password').fill(password);
   await page.locator('#kc-login').click();
   await expect(page.getByText('Signed in to local identity preview.')).toBeVisible({timeout:30000});
   const old=(await page.context().cookies(app)).find(c=>c.name==='rpd-local-customer-session');
   expect(Boolean(old?.httpOnly&&old.secure&&old.sameSite==='Lax'&&old.value.length===43)).toBe(true);
   expect(await page.evaluate(()=>document.cookie.includes('rpd-local-customer-session'))).toBe(false);
   expect(await page.evaluate(()=>/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./.test(JSON.stringify([localStorage,sessionStorage])))).toBe(false);
   expect((await page.request.get(app+'/app')).status()).toBe(404);
   expect((await page.request.get(app+'/admin')).status()).toBe(404);
   await page.goto('/identity-preview/platform');
   await expect(page.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible();
   await page.goto('/identity-preview/customer');
   const rejected=await page.request.post(app+'/auth/logout/customer',{headers:{Origin:app},form:{csrf:'invalid'}});
   expect(rejected.status()).toBe(403);
   await page.getByRole('button',{name:'Refresh session'}).click();
   await expect(page.getByText('Signed in to local identity preview.')).toBeVisible({timeout:30000});
   const rotated=(await page.context().cookies(app)).find(c=>c.name==='rpd-local-customer-session');
   expect(Boolean(rotated&&old&&rotated.value!==old.value)).toBe(true);
   const replay=await browser.newContext();
   try{
     await replay.addCookies([old!]);const p=await replay.newPage();await p.goto(app+'/identity-preview/customer');
     await expect(p.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible();
   }finally{await replay.close();}
   await page.getByRole('button',{name:'Sign out'}).click();
   await expect(page.getByRole('button',{name:'Sign in with Keycloak'})).toBeVisible({timeout:30000});
   expect((await page.context().cookies(app)).some(c=>c.name==='rpd-local-customer-session')).toBe(false);
   await expect(page.getByText('Identity provider logout could not be confirmed.',{exact:false})).toHaveCount(0);
 }finally{
   const removed=await request.delete(location.href,{headers:{Authorization:'Bearer '+admin}});
   expect(removed.status()).toBe(204);
 }
});
