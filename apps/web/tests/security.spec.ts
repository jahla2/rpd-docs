import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('trust center layout at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/security');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Trust center');
  await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
  await expect(page.locator('#trust-controls article.card').getByText('Existing source',{exact:true})).toHaveCount(6);
  await expect(page.locator('#trust-assurance article.card').getByText('Verification required',{exact:true})).toHaveCount(6);
  await expect(page.locator('#trust-assurance')).toContainText('No SOC 2');
  await expect(page.locator('form,input[type=file],input[type=password]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('trust-center.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([])}
 });
}
test('trust navigation and disclosure boundaries',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Main navigation'});await nav.getByRole('button',{name:'Company',exact:true}).click();await nav.getByRole('link',{name:'Trust center',exact:true}).click();await expect(page).toHaveURL('/security');
 await page.getByRole('link',{name:'Explore source-backed controls'}).click();await expect(page).toHaveURL('/security#trust-controls');
 const faq=page.locator('#trust-faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#trust-faq details').first()).toHaveAttribute('open','');await expect(page.locator('#trust-faq details').first()).toContainText('no live upload');
 await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('Trust center');
 await page.getByRole('link',{name:'Explore API permissions'}).click();await expect(page).toHaveURL('/docs');
});
