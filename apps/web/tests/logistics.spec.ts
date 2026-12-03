import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('logistics layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/solutions/logistics');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Logistics');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  const demo=page.locator('.logistics-demo');await expect(demo).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await demo.getByRole('button',{name:/Missing receipt/}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await demo.getByRole('button',{name:'Reset preview'}).click();expect(errors).toEqual([]);
  if(width===390||width===1440){
   await page.screenshot({path:info.outputPath('logistics.png'),fullPage:true});
   expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
  }
 });
}
test('logistics comparisons preserve missing and mismatched evidence',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/solutions/logistics');const demo=page.locator('.logistics-demo');const status=demo.getByRole('status');
 await expect(status).toContainText('Received − expected: -3 boxes');await expect(status).toContainText('Short delivery');
 await demo.getByRole('button',{name:/Damaged items/}).click();await expect(status).toContainText('Reported undamaged quantity: 18 boxes');await expect(status).toContainText('Review required');
 await expect(demo.locator('.recon-inspector')).toContainText('sample-receipt-203.pdf · Page 1 · Line 1');
 const wrong=demo.getByRole('button',{name:/Different shipment/});await wrong.focus();await page.keyboard.press('Enter');await expect(status).toContainText('Shipment reference mismatch');await expect(status).toContainText('Not comparable');
 await demo.getByRole('button',{name:/Missing receipt/}).click();await expect(status).toContainText('Missing delivery receipt');await expect(status).toContainText('Reported undamaged quantity: Unknown');
 await demo.getByRole('button',{name:/Complete delivery/}).click();await expect(status).toContainText('Fields aligned');await expect(status).toContainText('Physical inspection and authorization remain separate checks.');
 await demo.getByRole('button',{name:'Reset preview'}).click();await expect(status).toContainText('Short delivery');await demo.getByRole('button',{name:/Complete delivery/}).click();await page.reload();await expect(status).toContainText('Short delivery');expect(writes).toEqual([]);
});
test('logistics anchor, keyboard FAQ and cross-link work',async({page})=>{
 await page.goto('/solutions/logistics');await page.getByRole('link',{name:'Try delivery comparison'}).click();await expect(page).toHaveURL('/solutions/logistics#logistics-demo');
 const faq=page.locator('#logistics-faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#logistics-faq details').first()).toHaveAttribute('open','');
 await page.getByRole('link',{name:'Explore Procurement',exact:true}).last().click();await expect(page).toHaveURL('/solutions/procurement');
});
