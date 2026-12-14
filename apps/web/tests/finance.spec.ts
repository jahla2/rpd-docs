import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for(const width of [320,375,390,768,1024,1440]){
 test('finance layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/solutions/finance');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Finance & Accounts Payable');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  await expect(page.locator('.recon-demo')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Load sample ERP dataset'}).click();
  await expect(page.locator('.recon-row')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  if(width===390||width===1440){
   await page.screenshot({path:info.outputPath('finance.png'),fullPage:true});
   expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
  }
 });
}
test('finance evidence gates approval and export without write requests',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/solutions/finance');
 const demo=page.locator('.recon-demo');
 await demo.getByRole('button',{name:'Load sample ERP dataset'}).focus();
 await page.keyboard.press('Enter');
 const approve=demo.getByRole('button',{name:'Approve reconciliation'});
 await expect(approve).toBeDisabled();
 await demo.getByRole('button',{name:/INV-002/}).click();
 await expect(demo.locator('.recon-inspector')).toContainText('sample-statement.pdf · Page 1');
 await expect(demo.locator('.recon-inspector')).toContainText('USD 20.00');
 await demo.getByRole('button',{name:'Apply source evidence correction'}).click();
 await expect(approve).toBeDisabled();
 await demo.getByRole('button',{name:/INV-003/}).click();
 await demo.getByRole('button',{name:'Load supplemental ERP record'}).click();
 await expect(approve).toBeDisabled();
 await demo.getByRole('button',{name:/INV-004/}).click();
 await demo.getByRole('button',{name:'Load supplemental source document'}).click();
 await expect(approve).toBeEnabled();
 await approve.click();
 await demo.getByRole('button',{name:'Show CSV preview'}).click();
 await expect(demo.locator('.recon-export pre')).toContainText('"INV-002","USD","500.00","500.00"');
 await page.reload();
 await expect(demo.locator('.recon-empty')).toBeVisible();
 expect(writes).toEqual([]);
});
test('finance route links, anchor and keyboard FAQ work',async({page})=>{
 await page.goto('/product/reconciliation');
 await page.getByRole('link',{name:'Explore finance solution roadmap'}).click();
 await expect(page).toHaveURL('/solutions/finance');
 await page.getByRole('link',{name:'Try AP reconciliation preview'}).click();
 await expect(page).toHaveURL('/solutions/finance#finance-demo');
 const faq=page.locator('#finance-faq summary').first();
 await faq.focus();await page.keyboard.press('Enter');
 await expect(page.locator('#finance-faq details').first()).toHaveAttribute('open','');
 await page.getByRole('link',{name:'Explore document extraction',exact:true}).click();
 await expect(page).toHaveURL('/product/extraction');
});
