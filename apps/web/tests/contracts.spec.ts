import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('contracts layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/solutions/contracts');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Contracts');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  const demo=page.locator('.contracts-demo');await expect(demo).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await demo.getByRole('button',{name:/Renewal notice/}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await demo.getByRole('button',{name:'Reset preview'}).click();expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('contracts.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([])}
 });
}
test('contract corrections preserve original extraction and unresolved evidence',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/solutions/contracts');const demo=page.locator('.contracts-demo');const inspector=demo.locator('.recon-inspector');const count=demo.getByTestId('contract-issues');
 await expect(count).toHaveText('2');await expect(inspector).toContainText('sample-agreement-301.pdf · Page 2');
 const correction=demo.getByRole('button',{name:'Apply source evidence correction'});await correction.focus();await page.keyboard.press('Enter');
 await expect(count).toHaveText('1');await expect(demo.getByTestId('contract-original')).toHaveText('60 days');await expect(demo.getByTestId('contract-current')).toHaveText('30 days');
 await demo.getByRole('button',{name:/Renewal notice/}).click();await expect(inspector).toContainText('Manual review required');await expect(correction).toHaveCount(0);await expect(demo.getByRole('status')).toContainText('Pending review');
 await demo.getByRole('button',{name:'Reset preview'}).click();await expect(count).toHaveText('2');
 await correction.click();await page.reload();await expect(count).toHaveText('2');expect(writes).toEqual([]);
});
test('contracts anchor, keyboard FAQ and cross-links',async({page})=>{
 await page.goto('/solutions/contracts');await page.getByRole('link',{name:'Try contract review'}).click();await expect(page).toHaveURL('/solutions/contracts#contracts-demo');
 const faq=page.locator('#contracts-faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#contracts-faq details').first()).toHaveAttribute('open','');
 await page.getByRole('link',{name:'Explore Visual Review',exact:true}).last().click();await expect(page).toHaveURL('/product/review');
});
