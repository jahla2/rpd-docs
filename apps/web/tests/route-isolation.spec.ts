import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {workspaceDestinations} from '../src/features/workspace/navigation';
for(const width of [320,375,390,768,1024,1440]){
 test('auth route boundaries and workspace unavailable '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  for(const [path,title] of [['/login','Sign in'],['/signup','Get started'],['/forgot-password','Reset password']] as const){
   const response=await page.goto(path);expect(response?.status()).toBe(200);
   await expect(page.getByRole('heading',{level:1})).toHaveText(title);
   await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
   await expect(page.getByRole('heading',{name:'Try an illustrative account state.'})).toBeVisible();
   await expect(page.getByLabel('Sample email')).toHaveAttribute('readonly','');
   await expect(page.locator('#account-preview input:not([readonly])')).toHaveCount(0);
   await expect(page.locator('form,input[type=password],input[type=email],input[type=file]')).toHaveCount(0);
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
