import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {workspaceDestinations} from '../src/features/workspace/navigation';
import {summarizeDashboard} from '../src/demo/dashboard';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const [width,height] of [[390,844],[720,450],[844,390],[1440,900]]){
 test('dashboard acceptance reflow '+width+'x'+height,async({page},info)=>{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/app');
  await page.getByLabel('Sample date range').selectOption('30');
  const chart=page.locator('.dashboard-chart'),breakdown=page.locator('.dashboard-breakdown');
  for(const locator of [chart,breakdown])expect(await locator.evaluate(el=>{const parent=el.closest('article');if(!parent)return false;const style=getComputedStyle(parent);const available=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);return el.clientWidth>=available-2&&el.clientWidth<=available+2})).toBe(true);
  const plots=page.locator('.dashboard-chart-bar');const data=summarizeDashboard('demo-finance',30);await expect(plots).toHaveCount(30);
  const heights=await plots.evaluateAll(els=>els.map(el=>el.getBoundingClientRect().height));const max=Math.max(...data.series.map(point=>point.count));
  for(let i=0;i<heights.length;i++)expect(Math.abs(heights[i]/Math.max(...heights)-data.series[i].count/max)).toBeLessThan(.03);
  const summary=page.locator('.dashboard-chart-data summary');await summary.focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('table',{name:'Daily sample document counts'}).locator('tbody tr')).toHaveCount(30);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);expect(errors).toEqual([]);
  await page.screenshot({path:info.outputPath('dashboard-acceptance.png'),fullPage:true});
 });
}
test('all mobile destinations, current route and history',async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width:390,height:844});await page.goto('/app');
 const menu=page.getByRole('button',{name:'Menu',exact:true});const dialog=page.getByRole('dialog',{name:'Workspace menu'});
 for(const item of workspaceDestinations.filter(item=>item.path.startsWith('/app')&&item.path!=='/app')){
  await menu.click();await dialog.getByRole('link',{name:item.label,exact:true}).click();await expect(page).toHaveURL(item.path);
  await expect(dialog).not.toBeVisible();await expect(page.getByRole('heading',{level:1})).toHaveText(item.label);
  await menu.click();await expect(dialog.getByRole('link',{name:item.label,exact:true})).toHaveAttribute('aria-current','page');await page.keyboard.press('Escape');await expect(menu).toBeFocused();
 }
 await page.goBack();await expect(page).toHaveURL('/app/members');await page.goForward();await expect(page).toHaveURL('/app/settings');
 await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('Settings & Audit');
 await menu.click();await dialog.getByRole('link',{name:'API Documentation',exact:true}).click();await expect(page).toHaveURL('/docs');
});
test('keyboard entry and navigation focus, mobile drawer and local search',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/app');
 await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main#main')).toBeFocused();
 const menu=page.getByRole('button',{name:'Menu',exact:true});await menu.focus();await page.keyboard.press('Enter');const dialog=page.getByRole('dialog',{name:'Workspace menu'});await expect(dialog.getByRole('button',{name:'Close menu'})).toBeFocused();
 expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);await page.screenshot({path:info.outputPath('drawer-acceptance.png')});
 const destination=dialog.getByRole('link',{name:'Documents',exact:true});await destination.focus();await page.keyboard.press('Enter');await expect(page).toHaveURL('/app/documents');await expect(page.getByRole('heading',{level:1})).toBeFocused();
 const search=page.getByRole('button',{name:'Search',exact:true});await search.focus();await page.keyboard.press('Enter');const panel=page.getByRole('dialog',{name:'Search workspace pages'});await panel.getByLabel('Find a module').fill('no-such-module');await expect(panel.getByRole('status')).toHaveText('0 matching pages');
 await page.keyboard.press('Escape');await expect(search).toBeFocused();
});
