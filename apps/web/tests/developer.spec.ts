import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('developer docs layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/docs');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Developer documentation');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  const groups=page.locator('#developer-endpoints details');
  for(let i=0;i<await groups.count();i++){
   const group=groups.nth(i);await group.locator('summary').click();
   const region=group.getByRole('region');await expect(region).toBeVisible();
   expect(await region.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1})).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'expanded endpoint group '+i+' at '+width).toBe(true);
   await group.locator('summary').click();
  }
  await groups.nth(1).locator('summary').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('.docs-demo').getByRole('button',{name:'SSE events',exact:true}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('developer.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([])}
 });
}
test('examples switch and copy without sending API requests',async({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 const requests:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))requests.push(r.url())});
 await page.goto('/docs');const demo=page.locator('.docs-demo');const command=demo.getByLabel('Example request');
 await expect(command).toContainText('file=@sample-invoice.pdf');
 const sse=demo.getByRole('button',{name:'SSE events',exact:true});await sse.focus();await page.keyboard.press('Enter');
 await expect(command).toContainText('Last-Event-ID: 0');await expect(demo.getByLabel('Illustrative response')).toContainText('event: document.received');
 await demo.getByRole('button',{name:'Copy command'}).click();await expect(demo.getByRole('status')).toHaveText('Command copied.');
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('curl -N');
 await demo.getByRole('button',{name:'Result',exact:true}).click();await expect(demo.getByLabel('Illustrative response')).toContainText('RESULT_NOT_READY');
 await page.reload();await expect(command).toContainText('file=@sample-invoice.pdf');expect(requests).toEqual([]);
});
test('developer docs navigation, route inventory and OpenAPI boundary',async({page})=>{
 await page.goto('/');await page.locator('#developers').getByRole('link',{name:/Developer documentation/}).click();await expect(page).toHaveURL('/docs');
 await page.getByRole('link',{name:'Browse endpoints'}).click();await expect(page).toHaveURL('/docs#developer-endpoints');
 const health=page.locator('#developer-endpoints summary').first();await health.focus();await page.keyboard.press('Enter');await expect(page.getByRole('region',{name:'Health endpoints'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'OpenAPI specification'})).toBeVisible();
 await expect(page.locator('#developer-contracts')).toContainText('No OpenAPI document or Swagger route');
});
