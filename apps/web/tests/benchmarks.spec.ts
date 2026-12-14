import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('benchmarks layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/benchmarks');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Benchmarks');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  await expect(page.locator('#benchmark-evidence')).toContainText('10 / 10');
  await expect(page.locator('#benchmark-results').getByText('Not measured',{exact:true})).toHaveCount(3);
  await expect(page.locator('#benchmark-targets').getByText('Proposed target',{exact:true})).toHaveCount(6);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('benchmarks.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([])}
 });
}
test('benchmark evidence labels, keyboard FAQ, navigation and reload',async({page})=>{
 await page.goto('/');await page.locator('#benchmarks').getByRole('link',{name:'Benchmark methodology'}).click();await expect(page).toHaveURL('/benchmarks');
 await expect(page.locator('#benchmark-evidence').getByText('Synthetic only',{exact:true})).toHaveCount(4);
 await page.getByRole('link',{name:'Explore methodology'}).click();await expect(page).toHaveURL('/benchmarks#benchmark-methodology');
 const faq=page.locator('#benchmark-faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#benchmark-faq details').first()).toHaveAttribute('open','');
 await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('Benchmarks');
 await page.getByRole('link',{name:'Explore developer documentation',exact:true}).click();await expect(page).toHaveURL('/docs');
});
