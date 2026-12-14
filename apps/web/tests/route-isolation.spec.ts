import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {workspaceDestinations} from '../src/features/workspace/navigation';
for(const width of [320,375,390,768,1024,1440]){
 test('auth route boundaries and workspace unavailable '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  for(const [path,title] of [['/login','Sign in'],['/signup','Create your account'],['/forgot-password','Reset password']] as const){
   const response=await page.goto(path);expect(response?.status()).toBe(200);
   await expect(page.getByRole('heading',{level:1})).toHaveText(title);
   await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
   await expect(page.getByRole('heading',{name:'Try an illustrative account state.'})).toHaveCount(0);
   await expect(page.getByText('Sample scenario',{exact:true})).toHaveCount(0);
   await expect(page.getByText('Run local preview',{exact:true})).toHaveCount(0);
   await expect(page.getByLabel('Email address',{exact:true})).toBeDisabled();
   await expect(page.locator('.account-fields input:not([disabled])')).toHaveCount(0);
   await expect(page.locator('.account-submit')).toBeDisabled();
   await expect(page.locator('form,input[type=file],.marketing-header,.auth-preview-card')).toHaveCount(0);
   for(const input of await page.locator('.account-fields input').all())await expect(input).toHaveValue('');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(width===390||width===1440){
    await page.screenshot({path:info.outputPath(path.slice(1)+'-preview.png'),fullPage:true});
    expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
   }
  }
  for(const path of [...workspaceDestinations.filter(item=>item.path.startsWith('/app')).map(item=>item.path),'/app/unknown','/app/documents/FIN-001','/app/documents/OPS-001','/app/documents/unknown']){
   const response=await page.goto(path);expect(response?.status()).toBe(404);
   await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  }
 });
}
test('production recovery probe unavailable and auth reload preserves preview',async({page})=>{
 const response=await page.goto('/dev/recovery');expect(response?.status()).toBe(404);
 await expect(page.getByRole('heading',{name:'Development recovery probe'})).toHaveCount(0);
 await page.goto('/login');await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('Sign in');
 await page.getByRole('link',{name:'Back to home',exact:true}).click();await expect(page).toHaveURL('/');
});

test('all platform admin routes remain unavailable in production',async({page})=>{
 for(const path of ['/admin','/admin/tenants','/admin/users','/admin/jobs','/admin/health','/admin/models','/admin/billing','/admin/security','/admin/audit','/admin/settings','/admin/unknown']){
  expect((await page.goto(path))?.status(),path).toBe(404);
  await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  await expect(page.locator('.admin-shell')).toHaveCount(0);
 }
});

test('account page links do not create sessions or submit credentials',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/login');await page.getByRole('link',{name:'Create an account',exact:true}).click();await expect(page).toHaveURL('/signup');await expect(page.getByRole('button',{name:'Create account'})).toBeDisabled();await page.getByRole('link',{name:'Sign in',exact:true}).click();await page.getByRole('link',{name:'Forgot password?',exact:true}).click();await expect(page).toHaveURL('/forgot-password');await expect(page.getByRole('button',{name:'Send reset link'})).toBeDisabled();await page.getByRole('link',{name:'Back to sign in'}).click();await expect(page).toHaveURL('/login');expect(writes).toEqual([]);
});

for(const path of ['/login','/signup','/forgot-password']){
 test('minimal account portal animation and reduced motion '+path,async({page},info)=>{
  await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(path);
  const portal=page.locator('.account-portal');await expect(portal).toHaveAttribute('aria-hidden','true');await expect(portal.locator('.account-ring-base')).toHaveCount(8);await expect(portal.locator('.account-ring-arc')).toHaveCount(8);await expect(portal).toHaveCSS('pointer-events','none');
  await expect(page.locator('.account-card')).toBeVisible();await expect(page.locator('.account-shell')).toHaveCSS('background-color','rgb(255, 255, 255)');await expect(page.locator('.account-card')).toHaveCSS('background-color','rgb(255, 255, 255)');await expect(page.locator('.account-heading h1')).toHaveCSS('color','rgb(23, 32, 51)');await expect(page.locator('.account-submit')).toBeDisabled();await expect(page.locator('.account-notice')).toContainText('Account services are not connected yet.');
  const arc=portal.locator('.account-ring-arc').first();await expect(arc).toHaveCSS('animation-iteration-count','infinite');await expect(portal.locator('.account-portal-wave')).toHaveCSS('animation-iteration-count','infinite');
  await expect.poll(()=>arc.evaluate(el=>Number(el.getAnimations()[0]?.currentTime??0))).toBeGreaterThan(1500);
  const angle=await arc.evaluate(el=>getComputedStyle(el).rotate);await expect.poll(()=>arc.evaluate(el=>getComputedStyle(el).rotate)).not.toBe(angle);
  const motionPreference=page.getByRole('checkbox',{name:'Reduce motion',exact:true});await motionPreference.check();await expect(arc).toHaveCSS('animation-name','none');await expect(portal.locator('.account-portal-wave')).toBeHidden();await motionPreference.uncheck();await expect(arc).toHaveCSS('animation-iteration-count','infinite');
  await page.mouse.move(100,100);await expect.poll(()=>portal.evaluate(el=>el.style.getPropertyValue('--portal-x'))).not.toBe('');
  await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(()=>portal.evaluate(el=>el.style.getPropertyValue('--portal-x'))).toBe('');await expect(page.locator('.account-card')).toHaveCSS('animation-name','none');await expect(arc).toHaveCSS('animation-name','none');
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
  await page.screenshot({path:info.outputPath(path.slice(1)+'-portal-desktop.png'),fullPage:true});await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:info.outputPath(path.slice(1)+'-portal-mobile.png'),fullPage:true});
 });
}
