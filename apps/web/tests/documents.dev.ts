import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {initialDocuments} from '../src/demo/documents';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const width of [320,375,390,768,1024,1440]){
 test('documents library '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.goto('/app/documents');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Documents');
  await expect(page.getByRole('table',{name:'Synthetic document library'}).locator('tbody tr')).toHaveCount(8);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('documents-library.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([])}
 });
}
test('filter pagination selection and workspace isolation',async({page})=>{
 await page.goto('/app/documents');const table=page.getByRole('table',{name:'Synthetic document library'});
 await page.getByRole('navigation',{name:'Table pagination'}).getByRole('button',{name:'Next'}).click();await expect(page.getByText(/Page 2 of/)).toBeVisible();
 const id=initialDocuments('demo-finance')[0].id;await page.getByLabel('Search documents').fill(id);
 await expect(table.locator('tbody tr')).toHaveCount(1);await table.getByRole('button',{name:id,exact:true}).click();await expect(page.getByRole('heading',{name:'Selected document preview'})).toBeVisible();
 await page.getByLabel('Search documents').fill('no-such-sample');await expect(page.getByRole('heading',{name:'No matching documents'})).toBeVisible();await page.getByRole('button',{name:'Clear filters'}).click();
 await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');await expect(table).toContainText('OPS-');await expect(table).not.toContainText('FIN-');await expect(page.getByRole('heading',{name:'Selected document preview'})).toHaveCount(0);
});
test('batch validation and guarded actions never transfer files',async({page},info)=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.setViewportSize({width:390,height:844});await page.goto('/app/documents');
 const trigger=page.getByRole('button',{name:'Preview batch upload'});await trigger.click();
 const dialog=page.getByRole('dialog',{name:'Synthetic batch upload'});
 await expect(dialog.getByText('Duplicate sample source',{exact:true})).toBeVisible();await expect(dialog.getByText('Unsupported sample format',{exact:true})).toBeVisible();
 await dialog.getByRole('checkbox',{name:/Sample unsupported/}).check();await dialog.getByRole('checkbox',{name:/Sample over demo limit/}).check();
 await dialog.getByRole('checkbox',{name:/Duplicate sample source/}).check();
 await page.screenshot({path:info.outputPath('sample-batch.png')});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);
 await dialog.getByRole('button',{name:'Queue selected samples'}).click();await expect(dialog.getByRole('status')).toHaveText('2 sample records queued locally; 3 blocked. No files transferred.');
 await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
 await page.getByLabel('Search documents').fill('FIN-BATCH-INVOICE');
 await page.getByRole('button',{name:'Advance FIN-BATCH-INVOICE'}).click();await expect(page.getByRole('table',{name:'Synthetic document library'})).toContainText('45%');
 await page.getByRole('button',{name:'Cancel FIN-BATCH-INVOICE'}).click();await expect(page.getByRole('table',{name:'Synthetic document library'})).toContainText('Cancelled');
 await page.getByRole('button',{name:'Reprocess FIN-BATCH-INVOICE'}).click();await expect(page.getByRole('table',{name:'Synthetic document library'})).toContainText('Attempt 2');
 await expect(page.locator('input[type=file],input[type=password],input[type=email]')).toHaveCount(0);expect(writes).toEqual([]);
 await page.reload();await page.getByLabel('Search documents').fill('FIN-BATCH-INVOICE');await expect(page.getByRole('heading',{name:'No matching documents'})).toBeVisible();
});
test('document preview states recover locally',async({page})=>{
 await page.goto('/app/documents');for(const state of ['loading','empty','error','permission','offline']){
  await page.getByLabel('Library state').selectOption(state);await expect(page.getByRole('table',{name:'Synthetic document library'})).toHaveCount(0);await page.getByRole('button',{name:'Restore sample library'}).click();await expect(page.getByRole('table',{name:'Synthetic document library'})).toBeVisible();
 }
});
