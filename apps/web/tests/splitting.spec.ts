import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('splitting layout at '+width,async({page},info)=>{await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const response=await page.goto('/product/splitting');expect(response?.status()).toBe(200);await expect(page.getByRole('heading',{level:1})).toHaveText('Document Split & Merge');await expect(page.locator('.splitting-demo')).toBeVisible();await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);if(width===390||width===1440){await page.screenshot({path:info.outputPath('splitting.png'),fullPage:true});const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(result.violations).toEqual([])}});
}
test('manual split boundaries preserve page lineage',async({page})=>{await page.goto('/product/splitting');const demo=page.locator('.splitting-demo');await expect(demo.locator('.split-summary')).toContainText('2 documents · 4 pages');await demo.getByRole('checkbox',{name:'Split after page 2',exact:true}).uncheck();await expect(demo.locator('.split-summary')).toContainText('1 document · 4 pages');for(const n of [1,2,3])await demo.getByRole('checkbox',{name:'Split after page '+n,exact:true}).check();await expect(demo.locator('.split-summary')).toContainText('4 documents · 4 pages');await expect(demo.locator('.split-summary')).toContainText('Missing: 0 · Duplicate: 0 · Unexpected: 0');await expect(demo.locator('.split-output')).toHaveCount(4);await demo.getByRole('button',{name:'sample-statement.pdf · page 2',exact:true}).focus();await page.keyboard.press('Enter');await expect(demo.locator('.split-inspector')).toContainText('PACKET PAGE 4');await expect(demo.getByRole('button',{name:'Page 4 Supplier statement',exact:true})).toHaveAttribute('aria-pressed','true')});
test('merge order changes without losing source pages and reset restores default',async({page})=>{const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});await page.goto('/product/splitting');const demo=page.locator('.splitting-demo');await demo.getByRole('button',{name:'Merge documents',exact:true}).click();await expect(demo.locator('.split-summary')).toContainText('1 document · 4 pages');await demo.getByRole('button',{name:'Up: move sample-statement.pdf',exact:true}).click();await expect(demo.locator('.split-output li').first()).toContainText('sample-statement.pdf · page 1');await expect(demo.locator('.split-output li').last()).toContainText('sample-invoice.pdf · page 2');await expect(demo.locator('.split-summary')).toContainText('All source pages preserved');await expect(demo.getByRole('button',{name:'Up: move sample-statement.pdf',exact:true})).toBeDisabled();await demo.getByRole('button',{name:'Reset preview'}).click();await expect(demo.getByRole('button',{name:'Split documents'})).toHaveAttribute('aria-pressed','true');await expect(demo.getByRole('checkbox',{name:'Split after page 2'})).toBeChecked();expect(writes).toEqual([])});
test('splitting cross-link reload and FAQ',async({page})=>{await page.goto('/product/classification');await page.getByRole('link',{name:'Explore split & merge preview',exact:true}).click();await expect(page).toHaveURL('/product/splitting');await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('Document Split & Merge');const faq=page.locator('#splitting-faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#splitting-faq details').first()).toHaveAttribute('open','');await page.getByRole('link',{name:'Explore visual review preview'}).click();await expect(page).toHaveURL('/product/review')});

for(const width of [390,1440]){
 test('split and merge accessible names and merge-mode axe at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/product/splitting');
  const demo=page.locator('.splitting-demo');
  for(const [n,kind] of [[1,'Invoice'],[2,'Invoice'],[3,'Supplier statement'],[4,'Supplier statement']] as const){
   await expect(demo.locator('.split-thumbnail').nth(n-1)).toHaveAccessibleName('Page '+n+' '+kind);
  }
  await demo.getByRole('button',{name:'Merge documents',exact:true}).click();
  await expect(demo.getByRole('button',{name:'Up: move sample-invoice.pdf',exact:true})).toBeDisabled();
  await expect(demo.getByRole('button',{name:'Down: move sample-invoice.pdf',exact:true})).toBeEnabled();
  await demo.getByRole('button',{name:'Up: move sample-statement.pdf',exact:true}).click();
  await expect(demo.locator('.split-thumbnail').first()).toHaveAccessibleName('Page 3 Supplier statement');
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(result.violations).toEqual([]);
 });
}
