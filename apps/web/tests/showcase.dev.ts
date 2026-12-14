import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [320,375,390,768,1024,1440]){
 test('component baseline '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/dev/components');
  await expect(page.getByRole('heading',{name:'React component showcase'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Disabled action'})).toBeDisabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('component-showcase.png'),fullPage:true});
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();expect(result.violations).toEqual([]);
 });
}
test('controls, notifications and error recovery',async({page})=>{
 await page.goto('/dev/components');
 await page.getByRole('button',{name:'Primary action'}).click();
 await expect(page.getByText('Sample action completed.')).toBeVisible();
 await page.getByRole('button',{name:'Dismiss notification'}).click();
 await expect(page.getByText('Sample action completed.')).toHaveCount(0);
 await page.getByRole('button',{name:'Start sample operation'}).click();
 await expect(page.getByRole('button',{name:'Working…'})).toBeDisabled();
 await page.getByRole('button',{name:'Reset operation'}).click();
 await expect(page.getByRole('button',{name:'Start sample operation'})).toBeEnabled();
 const field=page.getByLabel('Sample document name');
 await expect(field).toHaveAttribute('aria-invalid','true');
 await page.getByRole('button',{name:'Toggle validation'}).click();
 await expect(field).toHaveValue('Invoice sample');
 await expect(field).toHaveAttribute('aria-invalid','false');
 await page.getByRole('button',{name:'Retry sample'}).click();
 await expect(page.getByText('Sample recovered locally.')).toBeVisible();
 await page.getByRole('button',{name:'Reset error'}).click();
 await expect(page.getByText('Sample unavailable')).toBeVisible();
});
test('dialog keyboard recovery, tab navigation and pagination',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/dev/components');
 const trigger=page.getByRole('button',{name:'Open sample dialog'});
 await trigger.click();
 const modal=page.getByRole('dialog',{name:'Sample dialog'});
 await expect(modal).toBeVisible();
 await expect(modal.getByRole('button',{name:'Close dialog'})).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(modal).not.toBeVisible();
 await expect(trigger).toBeFocused();
 const tab=page.getByRole('tab',{name:'Fields'});await tab.focus();await expect(tab).toBeFocused();
 await page.keyboard.press('ArrowRight');
 await expect(page.getByRole('tab',{name:'JSON'})).toBeFocused();
 await expect(page.getByRole('tabpanel',{name:'JSON'})).toBeVisible();
 await page.keyboard.press('End');
 await expect(page.getByRole('tab',{name:'Evidence'})).toHaveAttribute('aria-selected','true');
 const region=page.getByRole('region',{name:'Fictional documents'});
 await expect(region).toHaveAccessibleDescription(/Scroll horizontally/);
 await expect(page.getByText('Scroll horizontally to see all columns when needed.').first()).toBeVisible();
 expect(await region.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
 await region.focus();await page.keyboard.press('ArrowRight');
 await expect.poll(()=>region.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
 const pager=page.getByRole('navigation',{name:'Table pagination'});
 await expect(pager.getByRole('button',{name:'Previous'})).toBeDisabled();
 await pager.getByRole('button',{name:'Next'}).click();
 await expect(page.getByText('DEMO-03')).toBeVisible();
 await expect(pager.getByRole('button',{name:'Next'})).toBeDisabled();
 await pager.getByRole('button',{name:'Previous'}).click();
 await expect(page.getByText('DEMO-01')).toBeVisible();
 await page.reload();
 await expect(page.getByRole('tab',{name:'Fields'})).toHaveAttribute('aria-selected','true');
});

test('route render failure hides internal error in application and recovers on reload',async({page},info)=>{
 await page.goto('/dev/recovery');
 await expect(page.getByRole('heading',{name:'Development recovery probe'})).toBeVisible();
 await page.getByRole('button',{name:'Trigger sample render error'}).click();
 const main=page.locator('main#main');
 const heading=main.getByRole('heading',{name:'Something went wrong.'});
 await expect(heading).toBeVisible();
 await expect(heading).toBeFocused();
 // Next development diagnostics may display the deliberate exception outside the application main.
 await expect(main).not.toContainText('Fictional development recovery probe');
 await expect(main).toContainText('The preview could not load. No data was submitted.');
 await expect(main.getByRole('button',{name:'Try again'})).toBeVisible();
 await main.screenshot({path:info.outputPath('safe-route-recovery.png')});
 await main.getByRole('link',{name:'Return to home',exact:true}).click();await expect(page).toHaveURL('/');
 await page.goto('/dev/recovery');await page.reload();await expect(page.getByRole('heading',{name:'Development recovery probe'})).toBeVisible();
});

test('foundation reflow at 200 percent equivalent viewport and keyboard focus',async({page},info)=>{
 await page.setViewportSize({width:720,height:450});
 await page.goto('/dev/components');
 await expect(page.getByRole('heading',{name:'React component showcase'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const trigger=page.getByRole('button',{name:'Open sample dialog'});
 await trigger.focus();await page.keyboard.press('Enter');
 const modal=page.getByRole('dialog',{name:'Sample dialog'});
 await expect(modal).toBeVisible();
 const close=modal.getByRole('button',{name:'Close dialog'});
 const done=modal.getByRole('button',{name:'Done'});
 await expect(close).toBeFocused();
 await page.keyboard.press('Tab');await expect(done).toBeFocused();
 await page.keyboard.press('Shift+Tab');await expect(close).toBeFocused();
 await page.screenshot({path:info.outputPath('dialog-reflow-720.png')});
 await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await page.screenshot({path:info.outputPath('showcase-reflow-720.png'),fullPage:true});
});


test('foundation landscape, reduced motion, visible keyboard focus and control boundaries',async({page},info)=>{
 await page.setViewportSize({width:844,height:390});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/dev/components');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&getComputedStyle(document.documentElement).scrollBehavior==='auto')).toBe(true);
 const brand=page.getByRole('link',{name:'RPD Docs home'});await brand.focus();await page.keyboard.press('Tab');
 const primary=page.getByRole('button',{name:'Primary action',exact:true});await expect(primary).toBeFocused();
 expect(await primary.evaluate(el=>{const s=getComputedStyle(el);return el.matches(':focus-visible')&&s.outlineStyle==='solid'&&parseFloat(s.outlineWidth)>=3})).toBe(true);
 for(const button of await page.getByRole('button').all())if(await button.isVisible()){const box=await button.boundingBox();expect(box?.height??0).toBeGreaterThanOrEqual(44)}
 const field=page.getByLabel('Sample document name');await expect(field).toHaveCSS('border-top-color','rgb(180, 35, 24)');
 await page.getByRole('button',{name:'Toggle validation'}).click();await expect(field).toHaveCSS('border-top-color','rgb(83, 98, 122)');
 await page.screenshot({path:info.outputPath('showcase-landscape.png'),fullPage:true});
});

test('D1 shared icons, typography and semantic tokens',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/dev/components');
 const notify=page.getByRole('button',{name:'Show sample notification',exact:true});
 const icon=notify.locator('svg[data-icon="plus"]');
 await expect(icon).toHaveAttribute('aria-hidden','true');await expect(icon).toHaveAttribute('focusable','false');
 await expect(icon).toHaveCSS('width','16px');await expect(notify).toHaveCSS('min-width','44px');
 await notify.click();await expect(page.getByText('Sample notification.')).toBeVisible();
 const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Design primitives',exact:true})});
 await expect(card.locator('svg[data-icon="document"]')).toHaveCSS('width','24px');
 await expect(card.locator('.ui-accent-example')).toHaveCSS('color','rgb(15, 118, 110)');
 expect(await card.locator('code').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('monospace');
 expect(await card.locator('p').first().evaluate(el=>getComputedStyle(el).fontFamily)).toContain('Inter');
 await expect(card.locator('.ui-radius-example')).toHaveCSS('border-top-left-radius','12px');
 await expect(card.locator('.ui-radius-example>div')).toHaveCSS('border-top-left-radius','7px');
 await card.screenshot({path:info.outputPath('d1-design-primitives-mobile.png')});
 await page.setViewportSize({width:1440,height:900});
 await card.screenshot({path:info.outputPath('d1-design-primitives-desktop.png')});
});

for(const motion of ['no-preference','reduce'] as const){
 test('D5 busy feedback, skeleton and native dialog motion '+motion,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:motion});await page.goto('/dev/components');
  const start=page.getByRole('button',{name:'Start sample operation'});const original=await start.boundingBox();await start.click();
  const busy=page.getByRole('button',{name:'Working…',exact:true});await expect(busy).toBeDisabled();await expect(busy).toHaveAttribute('aria-busy','true');
  const spinner=busy.locator('.ui-spinner');await expect(spinner).toHaveAttribute('aria-hidden','true');expect(await spinner.evaluate(el=>getComputedStyle(el).animationName)).toBe(motion==='reduce'?'none':'ui-spin');
  expect((await busy.boundingBox())!.width).toBeGreaterThanOrEqual(original!.width-1);
  await page.getByRole('button',{name:'Reset operation'}).click();await expect(start).toBeEnabled();
  await expect(page.getByText('Loading sample documents',{exact:true})).toBeVisible();await expect(page.getByRole('alert').filter({hasText:'Sample connection unavailable'})).toBeVisible();
  const trigger=page.getByRole('button',{name:'Open sample dialog'});await trigger.focus();await page.keyboard.press('Enter');const modal=page.getByRole('dialog',{name:'Sample dialog'});
  await expect(modal).toBeVisible();await expect(modal.getByRole('button',{name:'Close dialog'})).toBeFocused();await expect(modal).toHaveCSS('opacity','1');
  expect(await modal.evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration)>0)).toBe(motion==='no-preference');
  await modal.screenshot({path:info.outputPath('d5-dialog-'+motion+'.png')});await page.keyboard.press('Escape');await expect(modal).not.toBeVisible();await expect(trigger).toBeFocused();
  await page.getByRole('button',{name:'Primary action'}).click();await expect(page.locator('.ui-toast [role=status]')).toHaveText('Sample action completed.');await page.getByRole('button',{name:'Dismiss notification'}).click();await expect(page.locator('.ui-toast-idle [role=status]')).toHaveText('');
 });
}
