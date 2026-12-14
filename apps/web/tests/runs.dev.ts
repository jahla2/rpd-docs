import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const width of [320,375,390,768,1024,1440]){
 test('extraction runs layout '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/app/extractions');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Extraction Runs');await expect(page.getByRole('table',{name:'Synthetic extraction runs'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('extraction-runs.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([])}
 });
}
test('configure, fail, retry, version comparison and no writes',async({page},info)=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.setViewportSize({width:390,height:844});await page.goto('/app/extractions');
 const trigger=page.getByRole('button',{name:'New sample run'}),dialog=page.getByRole('dialog',{name:'Configure sample extraction'});
 await trigger.click();await dialog.getByLabel('Sample schema').selectOption('receipt-v1');await dialog.getByLabel('Processing effort').selectOption('high');await dialog.getByRole('checkbox',{name:/Simulate mapping failure/}).check();
 await dialog.locator('fieldset input').first().check();await page.screenshot({path:info.outputPath('run-config.png')});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);
 await dialog.getByRole('button',{name:'Queue sample runs'}).click();await expect(dialog.getByRole('status')).toContainText('queued locally');await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
 const table=page.getByRole('table',{name:'Synthetic extraction runs'});const first=table.locator('tbody tr').first();const runId=await first.getByRole('button').first().innerText();
 for(let i=0;i<2;i++)await first.getByRole('button',{name:'Advance '+runId}).click();await expect(first).toContainText('Illustrative mapping failure');
 await first.getByRole('button',{name:'Retry '+runId}).click();for(let i=0;i<3;i++)await first.getByRole('button',{name:'Advance '+runId}).click();await expect(first).toContainText('Review required');await first.getByRole('button',{name:runId,exact:true}).click();await expect(page.getByLabel('Sample run result JSON')).toContainText('"version": 1');
 await trigger.click();await dialog.getByRole('checkbox',{name:/Simulate mapping failure/}).uncheck();await dialog.locator('fieldset input').first().check();await dialog.getByRole('button',{name:'Queue sample runs'}).click();await page.keyboard.press('Escape');
 const secondId=await first.getByRole('button').first().innerText();for(let i=0;i<3;i++)await first.getByRole('button',{name:'Advance '+secondId}).click();await first.getByRole('button',{name:secondId,exact:true}).click();await expect(page.getByLabel('Sample run result JSON')).toContainText('"version": 2');
 await page.getByLabel('Compare result version').selectOption(runId);await expect(page.getByRole('table',{name:'Sample version comparison'})).toContainText('Unchanged');expect(writes).toEqual([]);
});
test('workspace switching, filtering, reset and sample states',async({page})=>{
 await page.goto('/app/extractions');const table=page.getByRole('table',{name:'Synthetic extraction runs'});await page.getByLabel('Search runs').fill('missing');await expect(page.getByRole('heading',{name:'No matching runs'})).toBeVisible();await page.getByRole('button',{name:'Clear run filters'}).click();
 await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');await expect(table).toContainText('OPS-');await expect(table).not.toContainText('FIN-');
 for(const state of ['loading','empty','error','permission','offline']){await page.getByLabel('Run history state').selectOption(state);await expect(table).toHaveCount(0);await page.getByRole('button',{name:'Restore sample runs'}).click();await expect(table).toBeVisible()}
 await page.getByRole('button',{name:'Reset runs'}).click();await expect(table).toBeVisible();
});
