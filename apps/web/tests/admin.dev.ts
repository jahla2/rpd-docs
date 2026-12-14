import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {adminDestinations} from '../src/features/admin/navigation';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa'];
for(const width of [320,375,390,768,1024,1440]){
 test('admin shell, overview and registry at '+width,async({page},info)=>{
  const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
  await page.setViewportSize({width,height:900});expect((await page.goto('/admin'))?.status()).toBe(200);
  const main=page.locator('main#main');await expect(main.getByRole('heading',{level:1})).toHaveText('Platform overview');await expect(main.locator('.admin-preview-notice')).toContainText('Synthetic records only');
  await expect(main.getByRole('region',{name:'Sample platform metrics'}).locator('article')).toHaveCount(4);
  await expect(main.getByRole('table',{name:'Sample tenant overview'})).toContainText('Northstar Demo');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===390||width===1440){expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);await page.screenshot({path:info.outputPath('admin-overview.png'),fullPage:true})}
  if(width<1024){const summary=page.locator('.admin-mobile-menu summary');await summary.focus();await page.keyboard.press('Enter');await expect(page.locator('.admin-mobile-menu')).toHaveAttribute('open','')}
  await page.getByRole('navigation',{name:'Platform administration navigation'}).getByRole('link',{name:'Tenants',exact:true}).click();
  await expect(main.getByRole('heading',{level:1})).toHaveText('Tenants');await expect(main.getByRole('table',{name:'Sample tenant inventory'})).toBeVisible();
  await page.getByLabel('Search sample records').fill('Northstar');await expect(main.getByRole('status')).toHaveText('1 of 4 sample records');await page.getByRole('button',{name:'Inspect Northstar Demo'}).click();await expect(main.getByRole('region',{name:'Selected sample record'})).toContainText('TEN-001');
  await page.getByRole('button',{name:'Reset view'}).click();await page.getByLabel('Filter status').selectOption('Suspended');await expect(main.getByRole('status')).toHaveText('1 of 4 sample records');await expect(main.getByRole('table')).toContainText('Summit Demo');
  await page.getByLabel('Search sample records').fill('not-a-record');await expect(main.getByRole('heading',{name:'No matching sample records'})).toBeVisible();await page.getByRole('button',{name:'Clear filters'}).click();
  for(const state of ['loading','empty','error','permission','offline']){await page.getByLabel('Preview state').selectOption(state);await expect(main.getByRole('table')).toHaveCount(0);await page.getByRole('button',{name:'Reset view'}).click();await expect(main.getByRole('table')).toBeVisible()}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===390||width===1440){expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);await page.screenshot({path:info.outputPath('admin-tenants.png'),fullPage:true})}
  expect(writes).toEqual([]);
 });
}
test('all admin screens and unknown route, no customer navigation leakage',async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});
 for(const item of adminDestinations){expect((await page.goto(item.path))?.status()).toBe(200);const main=page.locator('main#main');await expect(main.getByRole('heading',{level:1})).toHaveText(item.path==='/admin'?'Platform overview':item.label);await expect(page.getByRole('navigation',{name:'Platform administration navigation'}).getByRole('link',{name:item.label,exact:true})).toHaveAttribute('aria-current','page');await expect(main.locator('input[type=password],input[type=file],input[type=email]')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);await page.screenshot({path:info.outputPath(item.path.replaceAll('/','-')+'.png'),fullPage:true})}
 expect((await page.goto('/admin/unknown'))?.status()).toBe(404);
 await page.goto('/app');await expect(page.getByRole('navigation',{name:'Workspace navigation'}).locator('a[href^="/admin"]')).toHaveCount(0);
 await page.goto('/');await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
});
