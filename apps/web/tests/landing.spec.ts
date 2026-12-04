import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { previewRoutes } from '../src/features/marketing/navigation';
for(const width of [320,375,390,768,1024,1440]){
 test('L01–L16 at '+width+'px',async({page},info)=>{await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('[data-section]')).toHaveCount(16);for(let i=1;i<=16;i++){const id='L'+String(i).padStart(2,'0');const section=page.locator('[data-section="'+id+'"]');await section.scrollIntoViewIfNeeded();await expect(section).toBeVisible();expect(await page.locator('.skip-link').evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');expect(await section.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=window.innerWidth+1})).toBe(true);if(width===390||width===1440)await section.screenshot({path:info.outputPath(id+'.png')});}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);if(width===390||width===1440){await page.screenshot({path:info.outputPath('landing.png'),fullPage:true});const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(results.violations).toEqual([])}});
}
test('sample switch, evidence, JSON, FAQ and keyboard',async({page})=>{await page.goto('/');await page.getByLabel('Sample document').selectOption('statement');await page.getByRole('button',{name:/Closing balance/}).click();await expect(page.getByRole('img',{name:/highlighted Closing balance/})).toBeVisible();await page.getByRole('button',{name:'JSON',exact:true}).click();await expect(page.locator('#playground pre')).toContainText('513.35');await page.getByRole('button',{name:'Fields',exact:true}).click();await expect(page.getByRole('button',{name:/Closing balance/})).toHaveAttribute('aria-pressed','true');const faq=page.locator('#faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#faq details').first()).toHaveAttribute('open','');});
test('mobile drawer focus, escape and navigation',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');const menu=page.getByRole('button',{name:/Menu/});await menu.click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(menu).toBeFocused();await menu.click();await page.getByRole('dialog').getByRole('link',{name:'Pricing',exact:true}).click();await expect(page).toHaveURL(/pricing/);await expect(page.getByRole('heading',{name:'Pricing'})).toBeVisible()});
test('desktop navigation and all preview routes',async({page,request})=>{await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.getByRole('button',{name:'Product',exact:true}).click();await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:/Extraction/})).toBeVisible();await page.keyboard.press('Escape');for(const route of Object.keys(previewRoutes)){const response=await request.get(route);expect(response.status(),route).toBe(200)}const response=await request.get('/app');expect(response.status()).toBe(404)});
test('copy sample JSON with permitted clipboard',async({page,context})=>{await context.grantPermissions(['clipboard-read','clipboard-write']);await page.goto('/');await page.getByRole('button',{name:'Copy JSON',exact:true}).click();await expect(page.locator('#playground [role=status]')).toHaveText('Sample JSON copied.');expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('INV-001')});
test('landscape and 200 percent equivalent reflow',async({page})=>{for(const [width,height] of [[844,390],[720,450]]){await page.setViewportSize({width,height});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}});


test('mobile get started closes drawer and opens playground',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:/Menu/}).click();await page.getByRole('dialog').getByRole('link',{name:'Get started'}).click();await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page).toHaveURL(/#playground$/)});

for(const width of [390,1440]){
 test('skip link is hidden until keyboard focus and transfers focus at '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto('/');const skip=page.locator('.skip-link');expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');await page.keyboard.press('Tab');await expect(skip).toBeFocused();expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).toBe('none');await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');await expect(page).toHaveURL(/#main$/);});
}
test('mobile dialog closes when resizing to desktop',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:/Menu/}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.setViewportSize({width:1440,height:900});await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible()});
test('not found route gives recoverable navigation',async({page})=>{const response=await page.goto('/unknown-preview-route');expect(response?.status()).toBe(404);await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();await page.getByRole('link',{name:'Return to home'}).click();await expect(page.getByRole('heading',{level:1})).toContainText('Turn documents into');});
test('clipboard failure remains local and recoverable',async({page})=>{await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('Denied'))}})});await page.goto('/');await page.getByRole('button',{name:'Copy JSON',exact:true}).click();await expect(page.locator('#playground [role=status]')).toContainText('Copy unavailable');await expect(page.locator('#playground pre')).toContainText('INV-001');});


test('landing acceptance: preview metadata and keyboard reflow',async({page},info)=>{
 await page.setViewportSize({width:720,height:450});
 await page.goto('/');
 await expect(page).toHaveTitle(/RPD Docs/);
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
 await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content','');
 await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
 await page.keyboard.press('Tab');await expect(page.locator('.skip-link')).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();
 const faq=page.locator('#faq summary').first();await faq.focus();await page.keyboard.press('Enter');
 await expect(page.locator('#faq details').first()).toHaveAttribute('open','');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await page.screenshot({path:info.outputPath('landing-720-reflow.png'),fullPage:true});
});

for(const reducedMotion of ['no-preference','reduce'] as const){
 test('landing shared disclosure icon and CTA at '+reducedMotion,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion});await page.goto('/');
  const details=page.locator('#faq details').first();const summary=details.locator('summary');const icon=summary.locator('svg[data-icon="plus"]');
  await expect(icon).toHaveAttribute('aria-hidden','true');await expect(icon).toHaveCSS('width','16px');
  expect(await icon.evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration)>0)).toBe(reducedMotion==='no-preference');
  await summary.focus();await page.keyboard.press('Enter');await expect(details).toHaveAttribute('open','');
  await expect.poll(()=>icon.evaluate(el=>Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).a*100))).toBe(71);
  await details.screenshot({path:info.outputPath('faq-open-'+reducedMotion+'.png')});
  await page.keyboard.press('Enter');await expect(details).not.toHaveAttribute('open','');
  await expect.poll(()=>icon.evaluate(el=>Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).a*100))).toBe(100);
  const final=page.locator('[data-section="L15"]').getByRole('link',{name:'Try a sample',exact:true});
  await expect(final.locator('svg[data-icon="arrowRight"]')).toHaveAttribute('aria-hidden','true');await final.click();await expect(page).toHaveURL(/#playground$/);
 });
}
