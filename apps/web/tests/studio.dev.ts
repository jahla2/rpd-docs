import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {dashboardFixtures} from '../src/demo/dashboard';
const doc=dashboardFixtures['demo-finance'].find(d=>d.pages>1&&d.status==='completed')!;
const path='/app/documents/'+doc.id;
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const width of [320,375,390,768,1024,1440]){
 test('studio layout '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(path);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Document Studio');await expect(page.getByRole('tab',{name:'Fields',exact:true})).toHaveAttribute('aria-selected','true');
  await expect(page.getByRole('img',{name:'Synthetic '+doc.kind+' page 1'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('document-studio.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([])}
 });
}
test('library links, page and evidence navigation, zoom rotation and reload',async({page})=>{
 await page.goto('/app/documents');await page.getByLabel('Search documents').fill(doc.id);
 await page.getByRole('table',{name:'Synthetic document library'}).getByRole('button',{name:doc.id,exact:true}).click();await page.getByRole('link',{name:'Open Document Studio'}).click();await expect(page).toHaveURL(path);
 await page.getByRole('button',{name:'Show '+(doc.kind==='Packing list'?'Total quantity':'Total amount')+' evidence'}).click();
 await expect(page.locator('[data-evidence="total"]')).toHaveAttribute('data-selected','true');await expect(page.getByRole('button',{name:'Page 2',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Zoom in'}).click();await expect(page.locator('.studio-controls')).toContainText('125%');
 await page.getByRole('button',{name:'Rotate',exact:true}).click();await expect(page.locator('.studio-paper')).toHaveAttribute('style',/rotate\(90deg\)/);
 await page.getByRole('tab',{name:'Tables',exact:true}).click();await page.getByRole('table',{name:'Synthetic line items'}).getByRole('button',{name:/Show .* evidence for/}).first().click();
 await expect(page.locator('[data-evidence="line-1-value"]')).toHaveAttribute('data-selected','true');
 await page.reload();await expect(page.getByRole('button',{name:'Page 1',exact:true})).toHaveAttribute('aria-pressed','true');
});
test('review validation, keyboard tabs, version conflict and local-only save',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto(path);const save=page.getByRole('button',{name:'Save local review'});await expect(save).toBeDisabled();
 await page.getByRole('button',{name:'Use source Document reference'}).click();await page.getByLabel('Review reason').fill('Match source');
 await page.getByRole('tab',{name:'Fields',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('tab',{name:'Tables',exact:true})).toBeFocused();
 await page.getByRole('tab',{name:'JSON',exact:true}).click();await expect(page.getByLabel('Draft JSON')).toContainText('"optional_note": null');
 await save.click();await expect(page.locator('.studio-review')).toContainText('Local review version saved.');
 await page.getByRole('tab',{name:'Versions',exact:true}).click();await expect(page.getByText('Version 2',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Simulate version conflict'}).click();await expect(save).toBeDisabled();
 await page.getByRole('button',{name:'Reload latest sample version'}).click();await expect(page.getByText('Working from version 3; latest local version 3.')).toBeVisible();
 for(const name of ['Parsed text','OCR','Validation','Trace']){await page.getByRole('tab',{name,exact:true}).click();await expect(page.getByRole('tabpanel',{name,exact:true})).toBeVisible()}
 expect(writes).toEqual([]);
});
test('selected workspace and unavailable results are explicit',async({page})=>{
 await page.goto(path);await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');await expect(page.getByRole('heading',{name:'Sample not in selected workspace'})).toBeVisible();await expect(page.getByRole('region',{name:'Synthetic source viewer'})).toHaveCount(0);
 await page.getByLabel('Workspace',{exact:true}).selectOption('demo-finance');await expect(page.getByRole('region',{name:'Synthetic source viewer'})).toBeVisible();
 const pending=dashboardFixtures['demo-finance'].find(d=>d.status==='queued')!;await page.goto('/app/documents/'+pending.id);await expect(page.getByRole('heading',{name:'Sample results unavailable'})).toBeVisible();
 const response=await page.goto('/app/documents/unknown');expect(response?.status()).toBe(404);
});

test('D4 studio desktop viewer width and page navigation preserve evidence access',async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(path);
 const viewer=page.locator('.studio-viewer'),results=page.locator('.studio-results'),pages=page.locator('.studio-pages');
 const v=await viewer.boundingBox(),r=await results.boundingBox(),p=await pages.boundingBox();expect(v&&r&&p).toBeTruthy();expect(Math.abs(v!.y-r!.y)).toBeLessThan(2);expect(p!.y+p!.height).toBeLessThanOrEqual(v!.y);
 await page.getByLabel('Viewer width (desktop)').selectOption('60');await expect.poll(async()=> (await viewer.boundingBox())!.width).toBeGreaterThan(v!.width);
 await page.getByRole('button',{name:'Fit page',exact:true}).click();await expect(page.getByRole('img',{name:'Synthetic '+doc.kind+' page 1'})).toBeVisible();
 await page.getByRole('tab',{name:'Tables',exact:true}).click();const table=page.getByRole('table',{name:'Synthetic line items'});await expect(table.locator('th.ui-table-numeric')).toHaveCSS('text-align','right');
 await table.getByRole('button',{name:/Show .* evidence for/}).first().click();await expect(page.locator('[data-evidence="line-1-value"]')).toHaveAttribute('data-selected','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.locator('.studio-layout').screenshot({path:info.outputPath('d4-studio-wide.png')});
 await page.setViewportSize({width:390,height:844});await expect(page.getByLabel('Viewer width (desktop)')).toBeHidden();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
