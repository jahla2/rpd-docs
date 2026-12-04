import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('procurement layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/solutions/procurement');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Procurement');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  await expect(page.locator('.procurement-demo')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  if(width===390||width===1440){
   await page.screenshot({path:info.outputPath('procurement.png'),fullPage:true});
   expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
  }
 });
}
test('compare source evidence and block equal-amount identity mismatches',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/solutions/procurement');const demo=page.locator('.procurement-demo');const status=demo.getByRole('status');
 await expect(status).toContainText('Quantity mismatch');await expect(status).toContainText('USD 50.00');
 await demo.getByRole('button',{name:/Unit price discrepancy/}).click();
 await expect(status).toContainText('USD 30.00');await expect(status).toContainText('Unit price mismatch');
 const identity=demo.getByRole('button',{name:/Different purchase order/});await identity.focus();await page.keyboard.press('Enter');
 await expect(status).toContainText('USD 0.00');await expect(status).toContainText('Review required');await expect(status).toContainText('Purchase order reference mismatch');
 await expect(demo.locator('.recon-inspector')).toContainText('sample-invoice-104.pdf · Page 1 · Line 1');
 await demo.getByRole('button',{name:/Aligned invoice/}).click();await expect(status).toContainText('Fields aligned');await expect(status).toContainText('Receipt and approval checks are still required.');
 await demo.getByRole('button',{name:'Reset preview'}).click();await expect(status).toContainText('Quantity mismatch');
 await demo.getByRole('button',{name:/Aligned invoice/}).click();await page.reload();await expect(status).toContainText('Quantity mismatch');expect(writes).toEqual([]);
});
test('procurement anchor, keyboard FAQ and cross-links',async({page})=>{
 await page.goto('/solutions/procurement');await page.getByRole('link',{name:'Try order comparison'}).click();await expect(page).toHaveURL('/solutions/procurement#procurement-demo');
 const faq=page.locator('#procurement-faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#procurement-faq details').first()).toHaveAttribute('open','');
 await page.getByRole('link',{name:'Explore Finance & AP',exact:true}).click();await expect(page).toHaveURL('/solutions/finance');
});
